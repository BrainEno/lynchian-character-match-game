#!/usr/bin/env node
/**
 * 启动 Android 模拟器 · `npm run android:emulator`
 *
 * 回答一个很具体的问题：**Windows 上有没有直接启动 Android 模拟器的办法？**
 * 有，而且不需要打开 Android Studio —— 就是 SDK 里的 emulator.exe：
 *
 *   %LOCALAPPDATA%\Android\Sdk\emulator\emulator.exe -avd Pixel_7_API_34
 *
 * 麻烦的是要找路径、想 AVD 名字、等它开机、确认 adb 连上。这个脚本把这几步包成一条命令：
 *   1. 找到 SDK 与 emulator
 *   2. 没有 AVD 就自动创建（复用已装的 system-image）
 *   3. 后台启动 + 等 sys.boot_completed
 *
 * 参数：
 *   --list          只列出 SDK / AVD / 已连接设备，不启动
 *   --dev           启动后直接进入 `tauri android dev`（只敲一条命令就能开始调试）
 *   --avd <名字>    指定 AVD（默认记住上次用的，或第一个）
 *   --cold          冷启动并清空数据（快照坏了、黑屏时用）
 *   --headless      不显示模拟器窗口（CI / 纯命令行）
 *   --gpu-sw        软件渲染（显卡驱动问题导致黑屏时的后备方案）
 *   --timeout <秒>  等开机的最长时间，默认 150
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { platform as osPlatform } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  IS_WIN,
  adbDevices,
  createAvd,
  findSdk,
  findSystemImage,
  listAvds,
  paths,
  waitForBoot,
} from './lib/android.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const opt = (n, d = null) => {
  const i = argv.indexOf(n);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d;
};

const NO_COLOR = !!process.env.NO_COLOR || !process.stdout.isTTY;
const C = Object.fromEntries(
  Object.entries({ reset: 0, dim: 2, bold: 1, red: 31, green: 32, yellow: 33, cyan: 36 }).map(([k, v]) => [
    k,
    NO_COLOR ? '' : `\x1b[${v}m`,
  ]),
);
const info = (s) => console.log(`${C.cyan}▸${C.reset} ${s}`);
const ok = (s) => console.log(`${C.green}✔${C.reset} ${s}`);
const warn = (s) => console.log(`${C.yellow}!${C.reset} ${s}`);
const die = (msg, hints = []) => {
  console.log(`${C.red}✖${C.reset} ${msg}`);
  for (const h of hints.filter(Boolean)) console.log(`  ${C.dim}${h}${C.reset}`);
  process.exit(1);
};

const AVD_NAME = 'RedRoom_Pixel7_API34';

/** 在项目里启动 tauri 命令：Windows 走 npx.cmd，避免 shell:true 带来的空格路径问题 */
function tauri(args) {
  const bin = IS_WIN ? 'npx.cmd' : 'npx';
  const r = spawnSync(bin, ['tauri', ...args], {
    stdio: 'inherit',
    cwd: ROOT,
    windowsHide: false,
    env: process.env,
  });
  if (r.error) die(`执行 npx tauri ${args.join(' ')} 失败：${r.error.message}`);
  process.exit(r.status ?? 0);
}

async function main() {
  const sdk = findSdk(opt('--sdk'));
  if (!sdk) {
    die('没找到 Android SDK。', [
      '装 Android Studio（自带 SDK）：https://developer.android.com/studio',
      ...(IS_WIN
        ? ['Windows 默认路径：%LOCALAPPDATA%\\Android\\Sdk', '装好后如果仍找不到，手动设置环境变量 ANDROID_HOME 指向该目录。']
        : ['macOS 默认路径：~/Library/Android/sdk', '也可以设 ANDROID_HOME 指向 SDK 目录。']),
    ]);
  }
  const p = paths(sdk);

  if (!existsSync(p.emulator)) {
    die('SDK 里缺少 emulator 组件。', [
      'Android Studio → SDK Manager → SDK Tools → 勾选 “Android Emulator” → Apply',
      IS_WIN ? '命令行：sdkmanager "emulator" "platform-tools"' : '命令行：sdkmanager "emulator" "platform-tools"',
    ]);
  }

  const avds = listAvds(p);
  const running = adbDevices(p).filter((d) => d.serial.startsWith('emulator-') && d.state === 'device');

  if (flag('--list')) {
    console.log('');
    console.log(`${C.bold}SDK${C.reset}        ${sdk}`);
    console.log(`${C.bold}emulator${C.reset}     ${p.emulator}`);
    console.log(`${C.bold}AVD${C.reset}          ${avds.length ? avds.join(' · ') : '（无，运行本命令会自动创建）'}`);
    console.log(`${C.bold}已连接设备${C.reset}   ${running.length ? running.map((d) => d.serial).join(' · ') : '（无）'}`);
    console.log('');
    return;
  }

  // 已经开着一台：直接复用，避免 AVD 被锁 / 多开一个窗口
  if (running.length) {
    const serial = running[0].serial;
    ok(`模拟器已经在运行：${serial}`);
    if (flag('--dev')) {
      info(`执行：npx tauri android dev ${serial}`);
      return tauri(['android', 'dev', serial]);
    }
    console.log(`${C.dim}下一步：npm run android:dev${C.reset}`);
    return;
  }

  // 选 AVD
  let avd = opt('--avd') ?? process.env.RED_ROOM_AVD;
  if (avd && !avds.includes(avd)) {
    warn(`指定的 AVD「${avd}」不存在，改用已有的。`);
    avd = null;
  }
  avd ??= avds[0];
  if (!avd) {
    const image = findSystemImage(p);
    if (!image) {
      die('没有任何 AVD，也没有可用的系统镜像。', [
        '最省事的办法：打开 Android Studio → Device Manager → Create device，点几下就能建好。',
        '或者装一个系统镜像后重跑本命令（会自动创建 AVD）：',
        `  sdkmanager "system-images;android-34;google_apis;x86_64"`,
        IS_WIN ? 'Windows 上 sdkmanager 位于 %LOCALAPPDATA%\\Android\\Sdk\\cmdline-tools\\latest\\bin' : '',
      ]);
    }
    if (!existsSync(p.avdmanager)) {
      die('缺少 cmdline-tools，无法自动创建 AVD。', [
        'Android Studio → SDK Manager → SDK Tools → 勾选 “Android SDK Command-line Tools (latest)” → Apply',
        '然后重跑 npm run android:emulator；也可以直接在 Device Manager 里手动创建。',
      ]);
    }
    info(`没有 AVD，用 ${image.pkg} 创建一个：${AVD_NAME}`);
    if (!createAvd(p, image, AVD_NAME)) {
      die('AVD 创建失败。', ['换成 Android Studio 的 Device Manager 手动创建（更稳），建好后再运行本命令。']);
    }
    ok(`已创建 AVD：${AVD_NAME}`);
    avd = AVD_NAME;
  } else {
    info(`使用 AVD：${avd}`);
  }

  // 启动：默认沿用快照，第二次启动通常几秒；--cold 干净启动
  const emuArgs = ['-avd', avd, '-netdelay', 'none', '-netspeed', 'full', '-no-boot-anim'];
  if (flag('--cold')) emuArgs.push('-no-snapshot-load', '-wipe-data');
  if (flag('--headless')) emuArgs.push('-no-window');
  if (flag('--gpu-sw')) emuArgs.push('-gpu', 'swiftshader_indirect');

  info('启动模拟器（窗口出现可能要几秒）…');
  const child = spawn(p.emulator, emuArgs, {
    detached: true,
    stdio: 'ignore',
    windowsHide: false,
    env: { ...process.env, ANDROID_SDK_ROOT: sdk, ANDROID_HOME: sdk },
  });
  child.unref();
  child.on('error', (e) => die(`无法启动模拟器：${e.message}`, ['确认 emulator 组件已安装且路径正确。']));

  // 等 adb 看到设备
  let serial = null;
  for (let i = 0; i < 60 && !serial; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const dev = adbDevices(p).find((d) => d.serial.startsWith('emulator-') && d.state === 'device');
    if (dev) serial = dev.serial;
    else if (i > 0 && i % 10 === 0) info('等待 adb 识别设备…');
  }
  if (!serial) {
    die('模拟器没能启动。', [
      IS_WIN && '最常见原因：没开启硬件虚拟化。任务管理器 → 性能 → CPU，看「虚拟化」是否为「已启用」。',
      IS_WIN && '未开启时：「启用或关闭 Windows 功能」勾选「虚拟机平台」与「Hyper-V」，重启电脑。',
      !IS_WIN && 'Linux 上确认 /dev/kvm 存在，且当前用户在 kvm 组里。',
      '也可以打开 Android Studio 的 Device Manager，它会提示并引导修复虚拟化问题。',
      '不想折腾模拟器？用真机：USB 连接手机 → 开发者选项 → 开启 USB 调试 → npm run android:dev',
      '显卡驱动导致黑屏的话：npm run android:emulator -- --gpu-sw',
    ]);
  }

  info(`设备已连接：${serial}，等待开机完成…`);
  const timeoutMs = Number(opt('--timeout', 150)) * 1000;
  let dots = 0;
  const booted = await waitForBoot(p, serial, {
    timeoutMs,
    onTick: () => {
      if (++dots % 12 === 0) info(`还在开机…（${Math.round((timeoutMs * dots) / 12000)}s）`);
      else if (!NO_COLOR) process.stdout.write(`${C.dim}.${C.reset}`);
    },
  });
  if (!NO_COLOR) process.stdout.write('\n');

  if (!booted) {
    warn('等得有点久：首次开机需要初始化系统，可能再要一两分钟。');
    warn('可以稍等后直接运行 npm run android:dev，它会连上这台设备。');
  } else {
    ok('模拟器已就绪。');
  }

  if (flag('--dev')) {
    info(`执行：npx tauri android dev ${serial}`);
    return tauri(['android', 'dev', serial]);
  }

  if (flag('--quiet')) return; // 被其它脚本调用时不需要提示
  console.log('');
  console.log(`${C.bold}下一步${C.reset}`);
  console.log(`  npm run android:dev              ${C.dim}# 调试模式，改代码自动刷新${C.reset}`);
  console.log(`  npm run android:dev -- ${serial}   ${C.dim}# 明确指定这台设备${C.reset}`);
  console.log(`${C.dim}真机同理：USB 连接并开启「USB 调试」后，npm run android:dev 会自动选中它。${C.reset}`);
}

main().catch((e) => die(e instanceof Error ? e.message : String(e)));
