#!/usr/bin/env node
/**
 * Android 调试一键入口 · `npm run android:dev`
 *
 * `tauri android dev` 本身没问题，但它有两道门槛：
 *   1. 第一次跑会要求先 `tauri android init`（生成 src-tauri/gen/android）
 *   2. DEVICE 参数只能作为位置参数传，写成 `--device` 会直接报错
 * 另外如果此时一台设备都没连，它给出的报错也不直观。
 *
 * 这个包装做了四件事：
 *   - 没有设备就先帮你把模拟器拉起来（--emulator / 自动）
 *   - 没有 Android 工程就先 init
 *   - 把设备名当成位置参数正确传下去
 *   - 结束时把可执行的下一步打印出来
 *
 * 用法：
 *   npm run android:dev                  # 有设备就用，没有就拉模拟器
 *   npm run android:dev -- emulator-5554 # 指定设备
 *   npm run android:dev -- --device      # 只看设备列表，不启动
 *   npm run android:dev -- --no-emulator # 只等真机，不启动模拟器
 */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { IS_WIN, adbDevices, findSdk, hasAndroidProject, listAvds, listNdks, paths } from './lib/android.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
/** 第一个不以 - 开头的参数视为设备名 */
const deviceArg = argv.find((a) => !a.startsWith('-'));

const NO_COLOR = !!process.env.NO_COLOR || !process.stdout.isTTY;
const C = Object.fromEntries(
  Object.entries({ reset: 0, dim: 2, bold: 1, red: 31, green: 32, yellow: 33, cyan: 36 }).map(([k, v]) => [
    k,
    NO_COLOR ? '' : `\x1b[${v}m`,
  ]),
);
const info = (s) => console.log(`${C.cyan}▸${C.reset} ${s}`);
const die = (msg, hints = []) => {
  console.log(`${C.red}✖${C.reset} ${msg}`);
  for (const h of hints.filter(Boolean)) console.log(`  ${C.dim}${h}${C.reset}`);
  process.exit(1);
};

const npx = (args, opts = {}) =>
  spawnSync(IS_WIN ? 'npx.cmd' : 'npx', args, { stdio: 'inherit', cwd: ROOT, env: process.env, ...opts });

/** 构建 Android 工程需要「Rust + NDK + JDK」三件套，缺哪个先说哪个 */
function preflight() {
  const { sdk, p } = devices();
  const missing = [];
  const has = (cmd) => spawnSync(cmd, ['--version'], { encoding: 'utf8', windowsHide: true }).status === 0;
  if (!has(IS_WIN ? 'cargo.exe' : 'cargo')) missing.push('Rust（https://rustup.rs，装完重开终端让 PATH 生效）');
  if (!has('java')) missing.push('JDK 17+（Android Studio 自带，或用 npm run setup 自动装）');
  if (sdk && !listNdks(p).length) missing.push('Android NDK（Android Studio → SDK Manager → SDK Tools → NDK (Side by side)）');
  return missing;
}

function devices() {
  const sdk = findSdk();
  if (!sdk) return { sdk: null, list: [], avds: [] };
  const p = paths(sdk);
  return { sdk, p, list: adbDevices(p), avds: listAvds(p) };
}

function main() {
  const { sdk, p, list } = devices();

  if (!sdk) {
    die('没找到 Android SDK，先装 Android Studio。', [
      '装好后运行 npm run doctor 确认；详细步骤见 docs/ANDROID.md',
      '只想玩网页版：npm run dev',
    ]);
  }

  // 只查看设备
  if (flag('--device') || flag('--devices') || flag('--list')) {
    const usable = list.filter((d) => d.state === 'device');
    console.log('');
    console.log(`${C.bold}Android 设备${C.reset}  ${C.dim}${sdk}${C.reset}`);
    if (!list.length) console.log('   （未连接任何设备 / 模拟器）');
    for (const d of list) {
      const tag = d.state === 'device' ? `${C.green}可调试${C.reset}` : `${C.yellow}${d.state}${C.reset}`;
      console.log(`   ${d.serial.padEnd(18)} ${tag}`);
    }
    if (!usable.length) {
      console.log(`${C.dim}   启动模拟器：npm run android:emulator${C.reset}`);
      console.log(`${C.dim}   真机：USB 连接 + 开发者选项里打开「USB 调试」，首次连接手机上会弹授权窗${C.reset}`);
    }
    console.log('');
    return;
  }

  // 没连设备：默认把模拟器拉起来（init 之前也能用，因为模拟器不依赖工程）
  const ready = list.find((d) => d.state === 'device');
  if (!ready) {
    if (flag('--no-emulator')) {
      die('没有可用的 Android 设备。', [
        '插上手机并开启「USB 调试」，或先运行 npm run android:emulator',
        '当前设备状态可以用 npm run android:dev -- --device 查看',
      ]);
    }
    info('没有检测到设备，先启动模拟器…');
    const r = spawnSync(process.execPath, [resolve(ROOT, 'scripts/android-emulator.mjs'), '--quiet'], {
      stdio: 'inherit',
      cwd: ROOT,
      env: process.env,
    });
    if (r.status !== 0) process.exit(r.status ?? 1);

    const after = devices().list.find((d) => d.state === 'device');
    if (!after) die('模拟器没起来，没法继续。', ['先单独运行 npm run android:emulator 看具体报错。']);
  }

  if (process.env.RED_ROOM_BOOT_ONLY) {
    console.log('已确认设备：', devices().list.map((d) => d.serial).join(', '));
    return;
  }

  // 首次运行需要生成 Android 工程
  if (!hasAndroidProject(ROOT)) {
    const missing = preflight();
    if (missing.length) {
      die('还缺几样东西，先生成不了 Android 工程：', missing.map((m) => `· ${m}`));
    }
    info('首次运行，生成本地 Android 工程（src-tauri/gen/android，已加入 .gitignore）…');
    const r = npx(['tauri', 'android', 'init']);
    if (r.status !== 0) {
      die('tauri android init 失败。', [
        '先运行 npm run doctor：它会逐项指出缺什么，并给出可直接复制的修复命令。',
        '详细排查（NDK / JDK / Rust target）见 docs/ANDROID.md 的「常见故障」一节。',
      ]);
    }
  }

  const target = deviceArg ?? devices().list.find((d) => d.state === 'device')?.serial;
  const args = ['tauri', 'android', 'dev', ...(target ? [target] : [])];
  info(`执行：npx ${args.join(' ')}`);

  const r = spawnSync(IS_WIN ? 'npx.cmd' : 'npx', args, {
    stdio: 'inherit',
    cwd: ROOT,
    env: { ...process.env, ANDROID_SDK_ROOT: process.env.ANDROID_SDK_ROOT ?? sdk, ANDROID_HOME: process.env.ANDROID_HOME ?? sdk },
  });
  process.exit(r.status ?? 0);
}

main();
