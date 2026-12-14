#!/usr/bin/env node
/**
 * 开发环境一键入口 · `npm run setup` / `npm run android:setup`
 *
 * 参数（与 scripts/setup.sh 的约定一致，两边可以互相迁移）：
 *   --desktop   桌面端工具链（默认）
 *   --android   加上 JDK / SDK / NDK / 模拟器 / AVD
 *   --ios       加上 iOS 相关提示（仅 macOS 有意义）
 *   --all       等同于 --android --desktop
 *   --check     只看缺什么，不做任何改动
 *
 * - Windows：转交给 scripts/setup-windows.ps1（winget + rustup + Android SDK 全自动）
 * - macOS / Linux：没有把握替用户改动系统，只打印「这一段复制粘贴」的命令
 *
 * 为什么要这个包装：Windows 的 PowerShell 执行策略默认禁止运行 .ps1，
 * 直接双击或 `.\scripts\setup-windows.ps1` 会报「无法加载文件」，
 * 对不熟悉的人来说这是第一个坎。这里用 `-ExecutionPolicy Bypass` 绕过，
 * 并且把这一条长命令包装成 `npm run setup`。
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findSdk, listAvds, listNdks, paths } from './lib/android.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const WANT_ANDROID = argv.includes('--android') || argv.includes('-Android') || argv.includes('--mobile') || argv.includes('--all');
const WANT_IOS = argv.includes('--ios') || argv.includes('--all');
const DESKTOP_ONLY = argv.includes('--desktop') && !WANT_ANDROID;
const CHECK = argv.includes('--check') || argv.includes('-Check') || argv.includes('--dry-run');
const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';

const NO_COLOR = !!process.env.NO_COLOR || !process.stdout.isTTY;
const C = Object.fromEntries(
  Object.entries({ reset: 0, dim: 2, bold: 1, red: 31, green: 32, yellow: 33, cyan: 36 }).map(([k, v]) => [
    k,
    NO_COLOR ? '' : `\x1b[${v}m`,
  ]),
);

if (IS_WIN) {
  const ps1 = join(ROOT, 'scripts', 'setup-windows.ps1');
  if (!existsSync(ps1)) {
    console.error(`找不到 ${ps1}`);
    process.exit(1);
  }
  // 优先用 PATH 里的 pwsh/powershell；Windows 10/11 一定有 powershell.exe
  const shell = ['pwsh', 'powershell'].find((s) => spawnSync(s, ['-NoProfile', '-Command', 'exit 0']).status === 0) ?? 'powershell';
  const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1];
  if (WANT_ANDROID) args.push('-Android');
  if (CHECK) args.push('-Check');
  if (DESKTOP_ONLY) args.push('-Skip', 'jdk,android,targets,avd', '-Android');
  console.log(`${C.cyan}▸${C.reset} 使用 ${shell} 运行一键安装脚本`);
  const r = spawnSync(shell, args, { stdio: 'inherit', cwd: ROOT });
  process.exit(r.status ?? 0);
}

// ── macOS / Linux：给命令，不擅自装系统包 ──
const mac = IS_MAC;
const lines = mac
  ? [
      ['Xcode 命令行工具', 'xcode-select --install'],
      ['Rust', 'curl --proto "=https" --tlsv1.2 -sSf https://sh.rustup.rs | sh'],
      ['Node.js（若未安装）', 'brew install node@22'],
      ['CocoaPods（iOS 用）', 'brew install cocoapods'],
    ]
  : [
      ['系统依赖', 'sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf'],
      ['Rust', 'curl --proto "=https" --tlsv1.2 -sSf https://sh.rustup.rs | sh'],
      ['Node.js（若未安装）', 'curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs'],
    ];

console.log('');
console.log(`${C.bold}${mac ? 'macOS' : 'Linux'} 开发环境${C.reset}  ${C.dim}（Windows 会自动安装，这里只列命令）${C.reset}`);
console.log('');
for (const [label, cmd] of lines) {
  console.log(`  ${label}`);
  console.log(`    ${C.cyan}${cmd}${C.reset}`);
}
if (WANT_IOS) {
  console.log('');
  console.log(`${C.bold}iOS${C.reset}  ${C.dim}${mac ? '' : '（仅 macOS 可构建 iOS）'}${C.reset}`);
  if (mac) {
    console.log(`  需要 Xcode 与 CocoaPods：`);
    console.log(`    ${C.cyan}xcode-select --install && brew install cocoapods${C.reset}`);
    console.log(`  添加 Rust 目标：${C.cyan}rustup target add aarch64-apple-ios aarch64-apple-ios-sim${C.reset}`);
    console.log(`  ${C.dim}详见 docs/ANDROID.md 的 iOS 一节。${C.reset}`);
  } else {
    console.log(`  ${C.dim}Windows / Linux 无法编译 iOS；用 CI 的 macos runner 或一台 Mac。见 docs/ANDROID.md。${C.reset}`);
  }
}
if (WANT_ANDROID) {
  const sdk = findSdk();
  console.log('');
  console.log(`${C.bold}安卓${C.reset}`);
  if (!sdk) {
    console.log('  没找到 Android SDK：');
    console.log(`    ${C.cyan}${mac ? 'brew install --cask android-commandlinetools' : 'sudo apt install android-sdk'}`);
    console.log(`    然后在环境变量里设置 ANDROID_HOME，并安装：sdkmanager "platforms;android-34" "build-tools;34.0.0" "emulator"${C.reset}`);
  } else {
    const p = paths(sdk);
    console.log(`  SDK：${sdk}`);
    console.log(`  NDK：${listNdks(p).join(', ') || '未安装 → sdkmanager "ndk;27.0.12077973"'}`);
    console.log(`  AVD：${listAvds(p).join(', ') || '未创建 → npm run android:emulator'}`);
    console.log(`    安装组件：${C.cyan}sdkmanager "platforms;android-34" "build-tools;34.0.0" "ndk;27.0.12077973" "emulator"${C.reset}`);
    console.log(`    加 Rust 目标：${C.cyan}rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android${C.reset}`);
  }
}
console.log('');
console.log(`${C.dim}装完运行 npm run doctor 逐项确认。${C.reset}`);
console.log('');
