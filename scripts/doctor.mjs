#!/usr/bin/env node
/**
 * 环境体检 · `npm run doctor`
 *
 * 目的：让「能不能跑起来」变成一个可以自己回答的问题。
 * 在 Windows / macOS / Linux 上逐项检查前端、Rust、Tauri 平台依赖、
 * Android 工具链与模拟器、iOS 工具链，并给出**可以直接复制粘贴**的修复命令。
 *
 * 设计原则：
 * - 只用 Node 内置模块，零依赖，`npm ci` 之前也能跑（只要 node 在）。
 * - 任何一项失败都不抛异常，最后统一给出退出码：0 = 可以开发；1 = 有阻塞项。
 * - 所有修复命令都带平台分支，Windows 用 PowerShell / winget，不要出现只有 bash 才认的写法。
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir, platform as osPlatform, release } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** 优先用「当前工作目录所在的项目」；找不到则退回脚本所在仓库 */
function findProjectRoot() {
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return resolve(dirname(fileURLToPath(import.meta.url)), '..');
}
const ROOT = findProjectRoot();
const IS_WIN = osPlatform() === 'win32';
const IS_MAC = osPlatform() === 'darwin';
const IS_LINUX = osPlatform() === 'linux';
const args = new Set(process.argv.slice(2));
const JSON_OUT = args.has('--json');

/**
 * 平台参数：all | web | desktop | android | ios
 * 与 scripts/doctor.sh 的约定保持一致（两个入口的用法可以互相迁移）。
 * 为了兼容旧用法，也接受 --android / --ios / --desktop / --web / --all。
 */
const PLATFORMS = ['all', 'web', 'desktop', 'android', 'ios'];
const FLAGS = new Set(['--json', '--no-color', '--mobile', '--android', '--ios', '--desktop', '--web', '--all', '-h', '--help']);
const positional = [...args].filter((a) => !a.startsWith('-'));

if (args.has('-h') || args.has('--help')) {
  console.log(`用法：node scripts/doctor.mjs [${PLATFORMS.join(' | ')}] [--json] [--no-color]

  all       检查当前系统能跑的所有平台（默认）
  web       只要网页端：Node / npm / 依赖 / dist
  desktop   Node + Rust + 当前系统的桌面依赖（WebView2 / Xcode / WebKitGTK）
  android   Node + Rust + JDK / SDK / NDK / 模拟器 / AVD / 虚拟化
  ios       Node + Rust + Xcode / CocoaPods / 模拟器

  --json      输出机器可读结果（CI 用）
  --no-color  关闭颜色

示例：npm run doctor:android
`);
  process.exit(0);
}

const unknown = positional.filter((a) => !PLATFORMS.includes(a));
if (unknown.length) {
  console.error(`未知参数：${unknown.join(', ')}（可选 ${PLATFORMS.join(' | ')}，加 --help 查看用法）`);
  process.exit(2);
}
void FLAGS;

const TARGET = positional[0] ?? 'all';
/** 是否检查某个平台 */
const want = (p) => TARGET === 'all' || TARGET === p;
const WANT_MOBILE = want('android') || want('ios');
const NO_COLOR = args.has('--no-color') || !!process.env.NO_COLOR || !process.stdout.isTTY;

const C = {
  reset: NO_COLOR ? '' : '\x1b[0m',
  dim: NO_COLOR ? '' : '\x1b[2m',
  bold: NO_COLOR ? '' : '\x1b[1m',
  red: NO_COLOR ? '' : '\x1b[31m',
  green: NO_COLOR ? '' : '\x1b[32m',
  yellow: NO_COLOR ? '' : '\x1b[33m',
  cyan: NO_COLOR ? '' : '\x1b[36m',
};

/** 运行一个命令并拿到 { code, out }；命令不存在时 code = null */
function run(cmd, argv = [], opts = {}) {
  const r = spawnSync(cmd, argv, {
    encoding: 'utf8',
    shell: IS_WIN, // Windows 上有些是 .cmd（npm / winget），需要 shell
    timeout: opts.timeout ?? 20000,
    env: { ...process.env, ...(opts.env ?? {}) },
    windowsHide: true,
  });
  if (r.error) return { code: null, out: '', err: r.error.message };
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}

/** 命令存在且退出码为 0 时返回版本行（有的工具把版本写到 stderr，例如 java） */
const has = (cmd, argv = ['--version']) => {
  const r = run(cmd, argv);
  if (r.code !== 0) return null;
  const line = `${r.out}\n${r.err}`.split('\n').map((s) => s.trim()).find(Boolean);
  return line || '已安装';
};

/** 取版本号里的第一个 x.y(.z) */
const ver = (s) => (s ? (/(\d+)\.(\d+)(?:\.(\d+))?/.exec(s) ?? []).slice(1).filter(Boolean) : []);
const atLeast = (s, major, minor = 0) => {
  const [a, b] = ver(s).map(Number);
  if (a === undefined) return false;
  return a > major || (a === major && b >= minor);
};

const results = [];
function add(section, name, status, detail, fix) {
  results.push({ section, name, status, detail: detail ?? '', fix: fix ?? '' });
}

/* ------------------------------------------------------------------ */
/* 1. 前端                                                             */
/* ------------------------------------------------------------------ */
function checkFrontend() {
  const node = process.versions.node;
  add('前端', 'Node.js', atLeast(node, 20, 19) ? 'ok' : 'fail', `v${node}`, '安装 Node.js 22 LTS：https://nodejs.org/zh-cn 或 winget install OpenJS.NodeJS.LTS');

  const npm = has('npm');
  add('前端', 'npm', npm ? 'ok' : 'fail', npm ?? '未找到', '随 Node.js 一起安装');

  const deps = existsSync(join(ROOT, 'node_modules', '.package-lock.json')) || existsSync(join(ROOT, 'node_modules', 'react'));
  add('前端', '依赖已安装', deps ? 'ok' : 'warn', deps ? 'node_modules 就绪' : '还没装依赖', 'npm ci');

  const dist = existsSync(join(ROOT, 'dist', 'index.html'));
  add('前端', '前端已构建（dist/）', dist ? 'ok' : 'warn', dist ? 'dist/index.html 存在' : 'Tauri 打包会自己构建，可忽略', 'npm run build');

  if (IS_WIN) {
    // 长路径会影响 cargo 与某些工具链
    const lp = run('reg', ['query', 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem', '/v', 'LongPathsEnabled']);
    const on = /0x1/.test(lp.out);
    add('前端', 'Windows 长路径支持', on ? 'ok' : 'warn', on ? '已开启' : '未开启（Rust 编译偶发路径过长）', '以管理员身份运行：reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem /v LongPathsEnabled /t REG_DWORD /d 1 /f');
  }
}

/* ------------------------------------------------------------------ */
/* 2. Rust / Tauri                                                     */
/* ------------------------------------------------------------------ */
function checkRust() {
  const rust = has('rustc');
  const ok = rust && atLeast(rust, 1, 77);
  add('Rust', 'rustc', ok ? 'ok' : rust ? 'fail' : 'fail', rust ?? '未找到', '安装 Rust：https://rustup.rs（Windows 会自动装 MSVC 工具链）');
  if (rust && !ok) results.at(-1).fix = 'rustup update stable（需要 ≥ 1.77.2）';

  const cargo = has('cargo');
  add('Rust', 'cargo', cargo ? 'ok' : 'fail', cargo ?? '未找到', '随 rustup 一起安装');

  const targets = run('rustup', ['target', 'list', '--installed']);
  const host = run('rustup', ['show', 'active-toolchain']);
  add('Rust', 'rustup 工具链', host.code === 0 ? 'ok' : 'warn', host.out || '未找到 rustup', '从 https://rustup.rs 安装 rustup 管理 Toolchain');
  if (targets.code === 0) {
    add('Rust', '已装 target', 'ok', targets.out.split('\n').join(' · ') || '无', '');
  }
  return { targets: targets.out };
}

function checkTauriCli() {
  const r = run(IS_WIN ? 'npx.cmd' : 'npx', ['--no-install', 'tauri', '--version']);
  const line = r.code === 0 ? r.out.split('\n').pop().trim() : '';
  add('Tauri', '@tauri-apps/cli', r.code === 0 ? 'ok' : 'fail', line || '未解析到本地 tauri CLI', 'npm ci（CLI 是 devDependency）');
  return line;
}

/* ------------------------------------------------------------------ */
/* 3. 桌面端系统依赖                                                   */
/* ------------------------------------------------------------------ */
function checkDesktopDeps() {
  if (IS_WIN) {
    // WebView2：Windows 10/11 一般已预装；缺了应用就白屏
    const guid = '{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
    const keys = [
      `HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\${guid}`,
      `HKLM\\SOFTWARE\\Microsoft\\EdgeUpdate\\Clients\\${guid}`,
      `HKCU\\SOFTWARE\\Microsoft\\EdgeUpdate\\Clients\\${guid}`,
    ];
    let found = null;
    for (const k of keys) {
      const r = run('reg', ['query', k, '/v', 'pv']);
      if (r.code === 0) {
        found = (/pv\s+REG_SZ\s+(\S+)/.exec(r.out) ?? [])[1] ?? '已安装';
        break;
      }
    }
    add('桌面端', 'WebView2 运行时', found ? 'ok' : 'warn', found ?? '未检测到（Win11 一般自带）', 'winget install Microsoft.EdgeWebView2Runtime');
    const vswhere = join(process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Microsoft Visual Studio', 'Installer', 'vswhere.exe');
    let msvc = null;
    if (existsSync(vswhere)) {
      const r = run(vswhere, ['-products', '*', '-requires', 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64', '-property', 'displayName', '-latest']);
      msvc = r.code === 0 ? r.out.split('\n')[0].trim() || null : null;
    }
    add('桌面端', 'MSVC C++ 生成工具', msvc ? 'ok' : 'warn', msvc ?? '未检测到「使用 C++ 的桌面开发」工作负载', 'winget install Microsoft.VisualStudio.2022.BuildTools 后在安装器里勾选「使用 C++ 的桌面开发」');
  } else if (IS_MAC) {
    const xcode = run('xcode-select', ['-p']);
    add('桌面端', 'Xcode 命令行工具', xcode.code === 0 ? 'ok' : 'fail', xcode.out || '未安装', 'xcode-select --install');
  } else if (IS_LINUX) {
    const pkgs = ['webkit2gtk-4.1', 'libappindicator3-1', 'librsvg2-dev'];
    const have = run('pkg-config', ['--exists', 'webkit2gtk-4.1'], { timeout: 5000 });
    add('桌面端', 'WebKitGTK 4.1', have.code === 0 ? 'ok' : 'warn', have.code === 0 ? '已安装' : '未检测到', 'sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf');
    add('桌面端', 'Linux 依赖清单', 'ok', pkgs.join(' · '), '');
  }
}

/* ------------------------------------------------------------------ */
/* 4. Android                                                          */
/* ------------------------------------------------------------------ */
function checkAndroid() {
  const java = has('java', ['-version']);
  const jOk = java && atLeast(java, 17);
  add('Android', 'JDK', jOk ? 'ok' : java ? 'fail' : 'fail', java ?? '未找到（需要 17+）', IS_WIN ? 'winget install EclipseAdoptium.Temurin.21.JDK' : '安装 JDK 17/21（Android Studio 自带）');

  const sdkCandidates = [
    process.env.ANDROID_SDK_ROOT,
    process.env.ANDROID_HOME,
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
    join(homedir(), 'AppData', 'Local', 'Android', 'Sdk'),
    join(homedir(), 'Library', 'Android', 'sdk'),
    join(homedir(), 'Android', 'Sdk'),
  ].filter(Boolean);
  const sdk = sdkCandidates.find((p) => existsSync(p));
  add('Android', 'Android SDK', sdk ? 'ok' : 'fail', sdk ?? '未找到 ANDROID_HOME / ANDROID_SDK_ROOT', '安装 Android Studio 并在 SDK Manager 里装 Platforms 34 / Build-Tools 34');
  if (sdk) {
    const ndkDir = join(sdk, 'ndk');
    const ndks = existsSync(ndkDir) ? readdirSync(ndkDir) : [];
    add('Android', 'NDK', ndks.length ? 'ok' : 'fail', ndks.join(' · ') || '未安装', 'Android Studio → SDK Manager → SDK Tools → NDK (Side by side)');

    const emu = join(sdk, 'emulator');
    const emuExe = join(emu, IS_WIN ? 'emulator.exe' : 'emulator');
    const emuOk = existsSync(emuExe);
    add('Android', '模拟器组件', emuOk ? 'ok' : 'fail', emuOk ? emu : '未安装 emulator 包', 'Android Studio → SDK Manager → SDK Tools → Android Emulator');

    if (emuOk) {
      const avds = run(emuExe, ['-list-avds']);
      const list = avds.code === 0 ? avds.out.split('\n').map((s) => s.trim()).filter(Boolean) : [];
      add('Android', '已创建的虚拟设备（AVD）', list.length ? 'ok' : 'fail', list.join(' · ') || '一个都没有', IS_WIN ? 'npm run android:setup（自动创建 Pixel 机型 AVD）' : '用 Android Studio Device Manager 新建，或 npm run android:setup');

      // 模拟器能不能启动，很大程度取决于虚拟化
      if (IS_WIN) {
        const hv = run('powershell', ['-NoProfile', '-Command', '(Get-CimInstance Win32_ComputerSystem).HypervisorPresent']);
        const ok = /true/i.test(hv.out);
        add('Android', '硬件虚拟化（Hyper-V/WHPX）', ok ? 'ok' : 'warn', ok ? '可用' : '未开启：模拟器会非常慢或根本起不来', '「启用或关闭 Windows 功能」勾选 虚拟机平台 + Hyper-V，重启后再看模拟器是否变快');
      }
      if (IS_LINUX) {
        const kvm = existsSync('/dev/kvm');
        add('Android', '/dev/kvm', kvm ? 'ok' : 'warn', kvm ? '可用' : '不可用（模拟器会极慢）', 'sudo apt install qemu-kvm && sudo usermod -aG kvm $USER（重登生效）');
      }
    }

    const adb = has('adb');
    const adbPath = adb ? adb : existsSync(join(sdk, 'platform-tools', IS_WIN ? 'adb.exe' : 'adb')) ? 'SDK 内置' : null;
    add('Android', 'adb', adbPath ? 'ok' : 'warn', adbPath ?? '未在 PATH 里（脚本会直接用 SDK 内的 adb）', '把 SDK 的 platform-tools 加进 PATH');
  }
  return sdk;
}

/* ------------------------------------------------------------------ */
/* 5. iOS                                                             */
/* ------------------------------------------------------------------ */
function checkIos() {
  if (!IS_MAC) {
    add('iOS', 'Xcode', 'skip', IS_WIN ? 'Windows 无法构建 iOS（需 macOS）' : '非 macOS', 'iOS 请用 GitHub Actions 的 macos runner，或借一台 Mac');
    add('iOS', 'CocoaPods', 'skip', '同上', '');
    return;
  }
  const xc = run('xcodebuild', ['-version']);
  add('iOS', 'Xcode', xc.code === 0 ? 'ok' : 'fail', xc.out.split('\n')[0] || '未安装', 'App Store 安装 Xcode，并 xcode-select --install');
  const pods = has('pod');
  add('iOS', 'CocoaPods', pods ? 'ok' : 'fail', pods ?? '未安装', 'brew install cocoapods');
  const sims = run('xcrun', ['simctl', 'list', 'devices', 'available']);
  const n = (sims.out.match(/iPhone/g) ?? []).length;
  add('iOS', '模拟器设备', n > 0 ? 'ok' : 'warn', `${n} 台 iPhone 模拟器`, 'Xcode → Settings → Components 下载 iOS 模拟器');
}

/* ------------------------------------------------------------------ */
/* 输出                                                               */
/* ------------------------------------------------------------------ */
const ICON = { ok: `${C.green}✔${C.reset}`, warn: `${C.yellow}!${C.reset}`, fail: `${C.red}✖${C.reset}`, skip: `${C.dim}–${C.reset}` };
const LABEL = { ok: 'OK', warn: '注意', fail: '缺失', skip: '跳过' };

function printHuman() {
  const sections = [...new Set(results.map((r) => r.section))];
  console.log('');
  console.log(`${C.bold}红房间 · 开发环境体检${C.reset}  ${C.dim}${TARGET} · ${osPlatform()} ${release()} · node ${process.versions.node}${C.reset}`);
  console.log(`${C.dim}项目：${ROOT}${C.reset}`);
  console.log(`${C.dim}需要修复时直接复制「修复」那一行的命令。${C.reset}`);
  for (const s of sections) {
    console.log(`\n${C.cyan}${C.bold}${s}${C.reset}`);
    for (const r of results.filter((x) => x.section === s)) {
      const detail = r.detail ? `${C.dim}${r.detail}${C.reset}` : '';
      console.log(`  ${ICON[r.status]} ${r.name.padEnd(22)} ${detail}`);
      if (r.fix && r.status !== 'ok' && r.status !== 'skip') console.log(`     ${C.dim}修复：${C.reset}${C.yellow}${r.fix}${C.reset}`);
    }
  }
  const fail = results.filter((r) => r.status === 'fail');
  const warn = results.filter((r) => r.status === 'warn');
  console.log('');
  if (!fail.length && !warn.length) {
    console.log(`${C.green}${C.bold}全部就绪。${C.reset} 现在可以：npm run dev / npm run desktop:dev / npm run android:dev`);
  } else {
    if (fail.length) console.log(`${C.red}${C.bold}${fail.length} 项缺失${C.reset}${C.dim}：桌面端 / 移动端还起不来，按上面的「修复」处理。${C.reset}`);
    if (warn.length) console.log(`${C.yellow}${warn.length} 项注意${C.reset}${C.dim}：通常不影响网页版，只影响个别平台。${C.reset}`);
    console.log(`${C.dim}只想先玩网页版：npm run dev，然后打开终端里打印的地址。${C.reset}`);
  }
  console.log('');
}

function main() {
  if (!existsSync(join(ROOT, 'package.json')) || !existsSync(join(ROOT, 'src-tauri', 'tauri.conf.json'))) {
    console.error(`这里看起来不是「红房间连连看」的项目目录：${process.cwd()}`);
    console.error('请在仓库根目录运行：npm run doctor');
    process.exit(2);
  }
  if (want('web') || want('desktop')) checkFrontend();
  checkRust();
  checkTauriCli();
  if (want('desktop')) checkDesktopDeps();
  const sdk = want('android') ? checkAndroid() : null;
  if (want('ios')) checkIos();

  const fail = results.filter((r) => r.status === 'fail');
  if (JSON_OUT) {
    console.log(JSON.stringify({ target: TARGET, platform: osPlatform(), release: release(), node: process.versions.node, androidSdk: sdk ?? null, mobile: WANT_MOBILE, ok: fail.length === 0, results }, null, 2));
  } else {
    printHuman();
  }
  process.exit(fail.length ? 1 : 0);
}

main();
