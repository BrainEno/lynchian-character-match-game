#!/usr/bin/env node
/**
 * PowerShell 脚本的静态检查 · `npm run lint:scripts`
 *
 * 为什么需要它：CI 跑在 Linux 上，没有 PowerShell，而 setup-windows.ps1 恰恰
 * 是最容易「一敲就报语法错」的文件。这里用保守的启发式规则兜住最常见的几类问题：
 *
 *   1. 花括号 / 圆括号 / 引号是否配平（跳过注释、字符串与 here-string）
 *   2. 是否用了 Windows PowerShell 5.1 不支持的语法（`??`、`??=`、`?.`、三元 `? :`）
 *      —— Win10/11 自带的是 5.1，用户不会先装 PowerShell 7
 *   3. 是否引用了不存在的函数（拼写错误往往到运行到那一行才炸）
 *   4. 是否写死了会过期的下载链接为主路径（只允许出现在兜底分支）
 *
 * 只做静态检查，不执行任何命令。
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const files = process.argv.slice(2);
const targets = files.length ? files : readdirSync('scripts').filter((f) => f.endsWith('.ps1')).map((f) => join('scripts', f));

let problems = 0;
const report = (file, line, msg) => {
  problems++;
  console.log(`  ✖ ${file}:${line}  ${msg}`);
};

/** 去掉注释与字符串内容（保留换行，保证行号不变），用于括号配平 */
function stripNonCode(src) {
  let out = '';
  let i = 0;
  let heredoc = null;
  while (i < src.length) {
    const rest = src.slice(i);
    // here-string 起始：@" 或 @' 放在行尾
    const hd = /^@(["'])\s*\r?\n/.exec(rest);
    if (!heredoc && hd) {
      heredoc = hd[1];
      out += ' '.repeat(hd[0].length);
      i += hd[0].length;
      continue;
    }
    if (heredoc) {
      // 行首的 "@ / '@ 结束 here-string
      const end = new RegExp(`^\\s*@${heredoc}`, 'm').exec(src.slice(i));
      if (end) {
        const chunk = src.slice(i, i + end.index + end[0].length);
        out += chunk.replace(/[^\n]/g, ' ');
        i += chunk.length;
        heredoc = null;
      } else {
        out += src.slice(i).replace(/[^\n]/g, ' ');
        break;
      }
      continue;
    }
    const ch = src[i];
    if (ch === '<' && src[i + 1] === '#') {
      const end = src.indexOf('#>', i + 2);
      const stop = end < 0 ? src.length : end + 2;
      out += src.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
      continue;
    }
    if (ch === '#') {
      const end = src.indexOf('\n', i);
      const stop = end < 0 ? src.length : end;
      out += ' '.repeat(stop - i);
      i = stop;
      continue;
    }
    if (ch === '"' || ch === "'") {
      // 单引号字符串里 '' 是转义；双引号里 `" 是转义
      let j = i + 1;
      while (j < src.length) {
        if (ch === "'" && src[j] === "'" && src[j + 1] === "'") { j += 2; continue; }
        if (ch === '"' && src[j] === '`') { j += 2; continue; }
        if (src[j] === ch) { j++; break; }
        j++;
      }
      out += ch + src.slice(i + 1, j - 1).replace(/[^\n]/g, ' ') + (src[j - 1] === ch ? ch : '');
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

for (const file of targets) {
  const raw = readFileSync(file, 'utf8');
  const code = stripNonCode(raw);
  const codeLines = code.split('\n');
  const rawLines = raw.split('\n');

  // 1) 括号配平
  const stack = [];
  const pairs = { '{': '}', '(': ')', '[': ']' };
  let line = 1;
  for (const ch of code) {
    if (ch === '\n') line++;
    if (pairs[ch]) stack.push({ ch, line });
    else if (ch === '}' || ch === ')' || ch === ']') {
      const top = stack.pop();
      if (!top || pairs[top.ch] !== ch) report(file, line, `多余的 ${ch}（未匹配）`);
    }
  }
  for (const left of stack) report(file, left.line, `${left.ch} 没有闭合`);

  // 2) PowerShell 7 专有语法（5.1 会直接报错）
  const ps7 = [
    [/\?\?/, '`??` 空合并运算符'],
    [/\?\?=/, '`??=` 运算符'],
    [/\?\.[A-Za-z_]/, '`?.` 空条件访问'],
    [/\s\?\s.*:\s/, '三元表达式 `?:`'],
    [/\busing\s+namespace\b/, '`using namespace`'],
    [/&&|\|\|/, '`&&` / `||` 管道链运算符'],
  ];
  codeLines.forEach((text, idx) => {
    for (const [re, label] of ps7) {
      if (re.test(text)) report(file, idx + 1, `PowerShell 5.1 不支持 ${label}：${text.trim().slice(0, 60)}`);
    }
  });

  // 3) 函数引用检查：收集定义，再检查调用
  const defined = new Set(
    [...raw.matchAll(/^\s*function\s+([A-Za-z0-9_-]+)/gm)].map((m) => m[1].toLowerCase()),
  );
  const known = new Set([
    // 内置 cmdlet / 别名里常用的
    'write-host', 'new-object', 'out-null', 'set-item', 'get-item', 'clear-host', 'set-content', 'get-content',
    'test-path', 'new-item', 'join-path', 'split-path', 'get-childitem', 'get-itemproperty',
    'select-object', 'where-object', 'foreach-object', 'get-command', 'get-ciminstance',
    'get-environmentvariable', 'set-environmentvariable', 'invoke-webrequest', 'expand-archive',
    'move-item', 'remove-item', 'add-content', 'select-string', 'push-location', 'pop-location',
    'start-process', 'set-location', 'get-location', 'test-connection', 'restart-computer',
  ]);
  // 在「去掉字符串」的代码上扫描，避免中文说明里的「手机-开发者」之类被误判
  codeLines.forEach((text, idx) => {
    let inFunctionDecl = false;
    for (const m of text.matchAll(/(^|[^\w-])([A-Z][a-z]+-[A-Z][A-Za-z0-9]*)\b/g)) {
      const name = m[2].toLowerCase();
      if (/^\s*function\s+/i.test(text) && text.search(/function/i) < m.index) inFunctionDecl = true;
      if (inFunctionDecl || defined.has(name) || known.has(name)) continue;
      // 形如 Hyper-V / Windows-... 的系统名词：后面跟中文或作为字符串内容，放过
      if (/^(hyper-v|windows-|active-directory)/.test(name)) continue;
      report(file, idx + 1, `调用了未定义的函数 ${m[2]}`);
    }
  });

  // 4) 写死的 command-line tools 链接只能出现在兜底注释里
  raw.split('\n').forEach((text, idx) => {
    const m = /commandlinetools-win-\d+_latest\.zip/.exec(text);
    if (!m) return;
    const context = rawLines.slice(Math.max(0, idx - 2), idx + 1).join(' ');
    if (/兜底|fallback|未能解析|已知可用/.test(context)) return;
    report(file, idx + 1, '写死的 cmdline-tools 版本号会过期，应该从 repository2-3.xml 解析');
  });

  if (!problems) console.log(`  ✔ ${file}  括号/引号配平，无 PS7 专属语法`);
}

if (problems) {
  console.log(`\n发现 ${problems} 处问题。`);
  process.exit(1);
}
console.log('PowerShell 静态检查通过。');
