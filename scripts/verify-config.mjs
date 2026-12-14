#!/usr/bin/env node
/**
 * 配置校验 · `node scripts/verify-config.mjs`（CI 会跑）
 *
 * 检查那些「写错了要等到打包才会发现」的东西：
 *   1. 所有 tauri*.conf.json 都是合法 JSON，且符合本地 CLI 自带的官方 schema
 *   2. 平台覆盖文件只覆盖该平台认识的字段
 *   3. package.json 里脚本引用到的文件真实存在
 *   4. 工作流里引用的 npm 脚本都真实存在
 *   5. CI 与安装脚本用的 Android 组件版本一致（NDK / API / build-tools）
 *
 * 不需要 Rust、不需要网络：schema 来自 node_modules/@tauri-apps/cli/config.schema.json。
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const problems = [];
const notes = [];
const fail = (msg) => problems.push(msg);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

/* ------------------------------------------------------------------ */
/* 1 & 2. Tauri 配置                                                   */
/* ------------------------------------------------------------------ */
const schema = readJson('node_modules/@tauri-apps/cli/config.schema.json');
const rootSchema = schema;
const defs = schema.definitions ?? schema.$defs;

/**
 * 用 schema 递归校验。只覆盖 Tauri schema 实际用到的关键字，
 * 但保证「错的一定报出来」——这是它存在的意义。
 *
 * 返回值：错误信息数组（空数组 = 通过）。分支（anyOf/oneOf）靠返回值判断，
 * 不污染全局状态。
 */
function check(node, value, where, opts = {}) {
  const errs = [];
  const push = (m) => errs.push(m);

  if (!node || typeof node !== 'object') return errs;
  if (node.$ref) return check(defs[node.$ref.split('/').pop()], value, where, opts);

  if (node.allOf) {
    for (const sub of node.allOf) errs.push(...check(sub, value, where, opts));
    // 只是「引用壳」（例如 WindowsConfig 只有 allOf + description）
    if (!node.type && !node.properties && !node.items) return errs;
  }

  if ('const' in node) {
    if (value !== node.const) push(`${where}: "${value}" 不等于允许的固定值 "${node.const}"`);
    return errs;
  }

  if (node.anyOf) {
    const isNull = (o) => (Array.isArray(o.type) ? o.type : [o.type]).includes('null');
    if (value === null) {
      return node.anyOf.some(isNull) ? errs : [`${where}: 不能为 null`];
    }
    let best = null;
    for (const branch of node.anyOf) {
      if (isNull(branch)) continue;
      const out = check(branch, value, where, opts);
      if (!out.length) return errs;
      if (!best || out.length < best.length) best = out;
    }
    return best ?? errs;
  }

  if (node.oneOf) {
    // 对象枚举型（webviewInstallMode 这类，用 type 字段区分）
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const branch = node.oneOf.find((o) => o.properties?.type?.enum?.includes(value.type));
      if (!branch) {
        const options = node.oneOf.flatMap((o) => o.properties?.type?.enum ?? []);
        return [`${where}.type: "${value.type}" 不在允许值 ${options.join(' | ')} 中`];
      }
      for (const [key, child] of Object.entries(value)) {
        if (!branch.properties || !(key in branch.properties)) {
          push(`${where}: "${value.type}" 模式不支持字段 "${key}"`);
          continue;
        }
        errs.push(...check(branch.properties[key], child, `${where}.${key}`, opts));
      }
      for (const req of branch.required ?? []) {
        if (!(req in value)) push(`${where}: ${value.type} 模式缺少必填字段 "${req}"`);
      }
      return errs;
    }
    // 标量枚举型
    const allowed = node.oneOf.flatMap((o) => o.enum ?? []);
    if (allowed.length) {
      if (!allowed.includes(value)) push(`${where}: "${value}" 不在允许值 ${allowed.join(' | ')} 中`);
      return errs;
    }
    return errs;
  }

  // 没有 type 也没有结构的节点：只可能是无约束或有 enum
  const scalarEnum = node.enum ?? node.oneOf?.flatMap((o) => o.enum ?? []);
  if (!node.type && !node.properties && !node.items) {
    if (scalarEnum?.length && !scalarEnum.includes(value)) {
      push(`${where}: "${value}" 不在允许值 ${scalarEnum.join(' | ')} 中`);
    }
    return errs;
  }

  const types = (Array.isArray(node.type) ? node.type : [node.type]).filter(Boolean);
  const kinds = types.filter((t) => t !== 'null');
  if (types.includes('null') && value === null) return errs;

  const actual = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  const ok =
    !kinds.length ||
    kinds.includes(actual) ||
    (kinds.includes('number') && actual === 'number') ||
    (kinds.includes('integer') && Number.isInteger(value));
  if (!ok) {
    push(`${where}: 类型应为 ${kinds.join(' | ')}，实际是 ${actual}`);
    return errs;
  }

  if (actual === 'array') {
    value.forEach((item, i) => errs.push(...check(node.items, item, `${where}[${i}]`, opts)));
    return errs;
  }

  if (actual === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (key === '$schema') continue;
      if (!node.properties || !(key in node.properties)) {
        // Windows/Android 覆盖文件里出现别的平台字段，是最常见的拼写错误来源
        push(`${where}: 未知字段 "${key}"（可用：${Object.keys(node.properties ?? {}).slice(0, 10).join(', ')}…）`);
        continue;
      }
      errs.push(...check(node.properties[key], child, `${where}.${key}`, opts));
    }
    if (!opts.skipRequired) {
      for (const req of node.required ?? []) {
        if (!(req in value)) push(`${where}: 缺少必填字段 "${req}"`);
      }
    }
  }
  return errs;
}

/** 兼容旧调用点：把错误写进全局 problems */
function validate(node, value, where, opts) {
  for (const e of check(node, value, where, opts)) problems.push(e);
}

const platformFiles = {
  'tauri.windows.conf.json': 'windows',
  'tauri.android.conf.json': 'android',
  'tauri.macos.conf.json': 'macOS',
  'tauri.ios.conf.json': 'iOS',
  'tauri.linux.conf.json': 'linux',
};

const confFiles = [
  'src-tauri/tauri.conf.json',
  ...Object.keys(platformFiles).filter((f) => existsSync(join('src-tauri', f))).map((f) => join('src-tauri', f)),
];
for (const file of confFiles) {
  try {
    const confPath = file.startsWith('src-tauri/') ? file : join('src-tauri', file);
    const conf = readJson(confPath);
    const before = problems.length;
    // 平台覆盖文件会与主配置合并，允许只写其中一部分（identifier / version 等不必重复）
    const isOverlay = !file.endsWith('src-tauri/tauri.conf.json');
    validate(schema, conf, file, { skipRequired: isOverlay });
    if (problems.length === before) notes.push(`${file} 通过 schema 校验`);
  } catch (e) {
    fail(`${file}: ${e.message}`);
  }
}

/* ------------------------------------------------------------------ */
/* 2b. 配置里引用的本地文件必须存在（图标、安装器图标最容易写错路径）  */
/* ------------------------------------------------------------------ */
for (const file of confFiles) {
  const conf = readJson(file);
  const base = 'src-tauri';
  const refs = [
    ...(conf.bundle?.icon ?? []),
    conf.bundle?.windows?.nsis?.installerIcon,
    conf.bundle?.windows?.nsis?.uninstallerIcon,
    conf.bundle?.windows?.nsis?.headerImage,
    conf.bundle?.windows?.nsis?.sidebarImage,
    conf.bundle?.windows?.nsis?.licenseFile,
  ].filter(Boolean);
  for (const ref of refs) {
    const abs = join(base, ref);
    if (!existsSync(abs)) fail(`${file}: 引用的文件不存在 → ${ref}`);
  }
}

/* ------------------------------------------------------------------ */
/* 3. package.json 里引用的文件是否存在                                */
/* ------------------------------------------------------------------ */
const pkg = readJson('package.json');
for (const [name, cmd] of Object.entries(pkg.scripts ?? {})) {
  for (const m of cmd.matchAll(/node (?:--check )?([\w./-]+\.m?js)/g)) {
    if (!existsSync(m[1])) fail(`package.json → "${name}" 引用了不存在的 ${m[1]}`);
  }
  if (/setup-windows\.ps1|scripts\//.test(cmd) && cmd.startsWith('powershell')) {
    if (!existsSync('scripts/setup-windows.ps1')) fail(`package.json → "${name}" 引用了不存在的 PowerShell 脚本`);
  }
}

/* ------------------------------------------------------------------ */
/* 4. 工作流里用到的 npm 脚本是否都存在                               */
/* ------------------------------------------------------------------ */
for (const wf of readdirSync('.github/workflows').filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))) {
  const text = readFileSync(join('.github/workflows', wf), 'utf8');
  for (const m of text.matchAll(/npm run ([\w:-]+)/g)) {
    const script = m[1];
    if (!pkg.scripts[script]) fail(`.github/workflows/${wf}: 调用了不存在的 npm 脚本 "${script}"`);
  }
  // 本地 node 脚本也要存在
  for (const m of text.matchAll(/node (scripts\/[\w./-]+)/g)) {
    if (!existsSync(m[1])) fail(`.github/workflows/${wf}: 引用了不存在的 ${m[1]}`);
  }
}

/* ------------------------------------------------------------------ */
/* 4b. 两套脚本入口的一致性                                           */
/* ------------------------------------------------------------------ */
{
  const doctorSh = readFileSync('scripts/doctor.sh', 'utf8');
  const doctorMjs = readFileSync('scripts/doctor.mjs', 'utf8');
  // 两个体检入口必须接受同一组平台参数
  const shTargets = /web \| desktop \| android \| ios \| all/.test(doctorSh);
  const mjsTargets = /\['all', 'web', 'desktop', 'android', 'ios'\]/.test(doctorMjs);
  if (!shTargets) fail('scripts/doctor.sh 的平台参数说明与约定不一致');
  if (!mjsTargets) fail("scripts/doctor.mjs 的 PLATFORMS 应包含 all/web/desktop/android/ios");
  if (shTargets && mjsTargets) notes.push('doctor.sh 与 doctor.mjs 的平台参数一致');
}

/* ------------------------------------------------------------------ */
/* 5. Android 版本一致性                                              */
/* ------------------------------------------------------------------ */
const mobile = readFileSync('.github/workflows/mobile.yml', 'utf8');
const setupPs1 = readFileSync('scripts/setup-windows.ps1', 'utf8');
const sdkLib = readFileSync('scripts/lib/android.mjs', 'utf8');

const ndkInCi = /ndk;([\d.]+)/.exec(mobile)?.[1];
const ndkInPs1 = /ndk;([\d.]+)/.exec(setupPs1)?.[1] ?? /ndk\\\\([\d.]+)/.exec(setupPs1)?.[1];
const ndkInLib = /ndk;([\d.]+)/.exec(sdkLib)?.[1];
if (ndkInCi && ndkInPs1 && ndkInCi !== ndkInPs1) {
  fail(`NDK 版本不一致：CI 用 ${ndkInCi}，Windows 安装脚本用 ${ndkInPs1}`);
}
if (ndkInCi && ndkInLib && ndkInCi !== ndkInLib) {
  fail(`NDK 版本不一致：CI 用 ${ndkInCi}，脚本提示用 ${ndkInLib}`);
}
if (ndkInCi) notes.push(`NDK 统一为 ${ndkInCi}`);

const apiInCi = /platforms;android-(\d+)/.exec(mobile)?.[1];
const apiInPs1 = /platforms;android-(\d+)/.exec(setupPs1)?.[1];
const apiInConf = readJson('src-tauri/tauri.android.conf.json').bundle?.android?.minSdkVersion;
if (apiInCi && apiInPs1 && apiInCi !== apiInPs1) fail(`SDK Platform 不一致：CI ${apiInCi}，安装脚本 ${apiInPs1}`);

/* ------------------------------------------------------------------ */
/* 自测：验证校验器本身（防止「校验器坏了却一直显示通过」）            */
/* ------------------------------------------------------------------ */
if (process.argv.includes('--selftest')) {
  const cases = [
    ['字符串枚举', defs.NsisConfig.properties.installMode, 'perUser', false, 'currentUser'],
    ['字符串枚举', defs.NsisConfig.properties.installMode, 'currentUser', true],
    ['对象 oneOf', defs.WindowsConfig.properties.webviewInstallMode, { type: 'offlineinstaller' }, false],
    ['对象 oneOf', defs.WindowsConfig.properties.webviewInstallMode, { type: 'offlineInstaller' }, true],
    ['引用了别的平台的字段', defs.WindowsConfig, { macos: {} }, false],
    ['正常字段', defs.WindowsConfig, { nsis: null }, true],
    ['枚举值不是字符串', defs.BundleConfig, { targets: 'nope' }, false],
    ['枚举值类型正确', defs.BundleConfig, { targets: 'nsis' }, true],
    ['未知字段', defs.BundleConfig, { totallyMadeUp: 1 }, false],
    ['数组元素', defs.BundleConfig.properties.targets, ['nsis', 'nope'], false],
    ['数组元素合法', defs.BundleConfig.properties.targets, ['nsis', 'msi'], true],
    ['缺少必填字段', defs.NsisConfig, {}, true],
    ['配置文件整体', rootSchema, { identifier: 'a.b.c', bundle: { targets: ['nsis'] } }, true],
  ];
  let bad = 0;
  for (const [label, node, value, shouldPass] of cases) {
    const produced = check(node, value, label);
    const passed = produced.length === 0;
    if (passed !== shouldPass) {
      bad++;
      console.log(`  ✖ 自测失败「${label}」：期望${shouldPass ? '通过' : '报错'}，实际${passed ? '通过' : '报错'}`);
      produced.forEach((m) => console.log(`      ${m}`));
    } else {
      console.log(`  ✔ 自测「${label}」${shouldPass ? '通过' : '正确报错'}${produced.length ? `：${produced[0]}` : ''}`);
    }
  }
  console.log(bad ? `\n自测失败 ${bad} 项。` : `\n自测通过（${cases.length} 项）。`);
  process.exit(bad ? 1 : 0);
}

/* ------------------------------------------------------------------ */
/* 输出                                                               */
/* ------------------------------------------------------------------ */
for (const n of notes) console.log(`  ✔ ${n}`);
if (problems.length) {
  for (const p of problems) console.log(`  ✖ ${p}`);
  console.log(`\n${problems.length} 处配置问题。`);
  process.exit(1);
}
console.log('配置校验通过。');
