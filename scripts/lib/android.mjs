/**
 * Android 工具链探测（供 scripts/*.mjs 复用）
 *
 * 这里只有「读」和「算」，不打印、不退出、不抛异常，
 * 方便单独调用和测试。
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir, platform as osPlatform } from 'node:os';
import { join } from 'node:path';

export const IS_WIN = osPlatform() === 'win32';
export const IS_MAC = osPlatform() === 'darwin';

/** Windows 下可执行文件要带 .exe / .bat，其余平台原样 */
export const exe = (name) => (IS_WIN ? (name === 'avdmanager' ? 'avdmanager.bat' : `${name}.exe`) : name);

/**
 * 依次尝试常见的 SDK 位置。Android Studio 的默认安装路径在这几个平台上
 * 差别很大，用户又经常不设 ANDROID_HOME，所以只能逐个探测。
 */
export function findSdk(explicit) {
  const candidates = [
    explicit,
    process.env.ANDROID_SDK_ROOT,
    process.env.ANDROID_HOME,
    IS_WIN && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : null,
    join(homedir(), 'AppData', 'Local', 'Android', 'Sdk'),
    join(homedir(), 'Library', 'Android', 'sdk'),
    join(homedir(), 'Android', 'Sdk'),
    join(homedir(), 'Android', 'sdk'),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (existsSync(join(dir, 'emulator')) || existsSync(join(dir, 'platform-tools')) || existsSync(join(dir, 'cmdline-tools'))) {
      return dir;
    }
  }
  return null;
}

export const paths = (sdk) => ({
  sdk,
  emulator: join(sdk, 'emulator', exe('emulator')),
  adb: join(sdk, 'platform-tools', exe('adb')),
  avdmanager: join(sdk, 'cmdline-tools', 'latest', 'bin', exe('avdmanager')),
  sdkmanager: join(sdk, 'cmdline-tools', 'latest', 'bin', exe('sdkmanager')),
  ndk: join(sdk, 'ndk'),
  systemImages: join(sdk, 'system-images'),
});

function capture(cmd, argv) {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', windowsHide: true, timeout: 20000 });
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}

/** 已连接设备：[{ serial, state }]，state 通常是 device / offline / unauthorized */
export function adbDevices(p) {
  if (!existsSync(p.adb)) return [];
  const { out } = capture(p.adb, ['devices']);
  return out
    .split('\n')
    .slice(1)
    .map((line) => line.trim().split(/\s+/))
    .filter((parts) => parts.length >= 2 && parts[1])
    .map(([serial, state]) => ({ serial, state }));
}

/** 已创建的 AVD 名。emulator -list-avds 会把日志混进 stdout，需要过滤 */
export function listAvds(p) {
  if (!existsSync(p.emulator)) return [];
  const { code, out } = capture(p.emulator, ['-list-avds']);
  if (code !== 0) return [];
  return out
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s) => !/^(INFO|WARNING|ERROR|\[)/i.test(s));
}

/**
 * 找一个能用的系统镜像。
 * 优先 Play Store 版（可登录账号），其次 google_apis（可 root），最后裸 default；
 * ABI 上 Apple Silicon 的 Mac 要 arm64，其它平台 x86_64；
 * API 版本取已安装里最新的。
 */
export function findSystemImage(p) {
  const root = p.systemImages;
  if (!existsSync(root)) return null;
  const abis = IS_MAC && process.arch === 'arm64' ? ['arm64-v8a', 'x86_64'] : ['x86_64', 'arm64-v8a'];
  const channels = ['google_apis_playstore', 'google_apis', 'default'];
  const apis = readdirSync(root)
    .filter((d) => /^android-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));

  for (const api of apis) {
    for (const channel of channels) {
      for (const abi of abis) {
        if (existsSync(join(root, api, channel, abi))) {
          return { api, channel, abi, pkg: `system-images;${api};${channel};${abi}` };
        }
      }
    }
  }
  return null;
}

/** NDK 版本号列表（Tauri 需要其中任意一个） */
export function listNdks(p) {
  if (!existsSync(p.ndk)) return [];
  return readdirSync(p.ndk).filter((d) => /^\d+\.\d+/.test(d));
}

/**
 * 创建 AVD。device profile 用 Pixel 7；个别 SDK 版本这个 id 不存在，
 * 失败就退化成默认机型——比直接报错友好。
 */
export function createAvd(p, image, name) {
  const base = ['create', 'avd', '-n', name, '-k', image.pkg, '--force'];
  let r = captureShell(p.avdmanager, [...base, '-d', 'pixel_7']);
  if (r.code !== 0) r = captureShell(p.avdmanager, base);
  return r.code === 0;
}

function captureShell(cmd, argv) {
  const r = spawnSync(cmd, argv, {
    input: 'no\n',
    encoding: 'utf8',
    windowsHide: true,
    shell: IS_WIN, // avdmanager.bat 必须经 cmd 才能执行
    timeout: 120000,
  });
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
}

/** 轮询 sys.boot_completed，直到模拟器真正可用 */
export function waitForBoot(p, serial, { timeoutMs = 150_000, onTick } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const { out } = capture(p.adb, ['-s', serial, 'shell', 'getprop', 'sys.boot_completed']);
      if (out.trim() === '1') return resolve(true);
      if (Date.now() - started >= timeoutMs) return resolve(false);
      onTick?.((Date.now() - started) / 1000);
      setTimeout(tick, 1500);
    };
    tick();
  });
}

/** 项目里是否已经生成过 Android 工程 */
export function hasAndroidProject(projectRoot) {
  return existsSync(join(projectRoot, 'src-tauri', 'gen', 'android'));
}
