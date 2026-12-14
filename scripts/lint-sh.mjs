#!/usr/bin/env node
/**
 * shell 脚本静态检查 · `npm run lint:scripts`
 *
 * `main` 上的 `scripts/*.sh` 已经由 CI 的 `shellcheck -x scripts/*.sh` 覆盖，
 * 但本地开发机上不一定装了 shellcheck（Windows 默认没有）。这里做两件事：
 *
 *   1. 所有 .sh 文件：语法检查 `bash -n`（覆盖率接近 100%，不需要额外依赖）
 *   2. 如果本机有 shellcheck：再跑一遍完整规则
 *
 * 没有 bash（极少数环境）时跳过而不是失败——CI 的 Linux runner 一定有。
 */
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'scripts';
const sh = readdirSync(DIR).filter((f) => f.endsWith('.sh')).sort();
if (!sh.length) {
  console.log('没有找到 .sh 文件，跳过。');
  process.exit(0);
}

const which = (cmd) => spawnSync(cmd, ['--version'], { encoding: 'utf8', windowsHide: true }).status === 0;
const hasBash = which('bash');
const hasShellcheck = which('shellcheck');

if (!hasBash) {
  console.log(`跳过：本机没有 bash（${sh.length} 个脚本未检查）。CI 的 Linux runner 会检查。`);
  process.exit(0);
}

let problems = 0;

for (const file of sh) {
  const path = join(DIR, file);
  const syntax = spawnSync('bash', ['-n', path], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    problems++;
    console.log(`  ✖ ${path}  语法错误`);
    console.log(
      (syntax.stderr || '')
        .split('\n')
        .filter(Boolean)
        .map((l) => `      ${l}`)
        .join('\n'),
    );
    continue;
  }
  if (hasShellcheck) {
    // -x：跟随 source 引用的 _common.sh
    const sc = spawnSync('shellcheck', ['-x', '-S', 'warning', path], { encoding: 'utf8' });
    if (sc.status !== 0) {
      problems++;
      console.log(`  ✖ ${path}  shellcheck`);
      console.log(
        (sc.stdout || '')
          .split('\n')
          .filter(Boolean)
          .slice(0, 12)
          .map((l) => `      ${l}`)
          .join('\n'),
      );
    } else {
      console.log(`  ✔ ${path}  语法 + shellcheck`);
      continue;
    }
    continue;
  }
  console.log(`  ✔ ${path}  语法（未装 shellcheck，跳过规则检查）`);
}

if (problems) {
  console.log(`\n${problems} 个脚本有问题。`);
  process.exit(1);
}
console.log(hasShellcheck ? `\n${sh.length} 个脚本通过检查。` : `\n${sh.length} 个脚本语法正确（安装 shellcheck 可获得更严格的检查）。`);
