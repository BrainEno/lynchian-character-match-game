# 角色美术圣经 · 生成流程

本目录是 `docs/design/lynchian-character-art-bible-v1.*` 的源码。设计稿与游戏代码解耦：
这里的脚本只读取 `src/data/characters.ts` 与 `src/art/*.tsx`，不写入 `src/`。

## 文件

| 文件 | 作用 |
| --- | --- |
| `look.ts` | **Lynchian Portrait Standard v2** 参数化渲染器：7 种骨相 × 11 种服装语法 × 6 种背景，输出 200×240 SVG 字符串 |
| `render.tsx` | 把现有 70 张立绘（`src/art/chars*.tsx` + `scenes.tsx`）渲染成自包含 SVG |
| `export.ts` | 批量导出「现状 v1 / 重绘 v2」为 data-URI，写入 `/tmp/uris.json` |
| `make-pdf.mjs` | 用 canvas 渲染 41 页 A4 文档（CJK 字体可靠），pdf-lib 组装为 PDF |

## 依赖

除了项目自身的 `vite-node`，还需要（用 `npm i --no-save` 安装，不进 `package.json`）：

```bash
npm i --no-save sharp @napi-rs/canvas pdf-lib @resvg/resvg-js
```

CJK 字体：从 `notofonts/noto-cjk` 提取 `NotoSansCJKsc.ttf` / `NotoSerifCJKsc.ttf` 到 `/tmp/fonts/`
（`make-pdf.mjs` 里写死了这两个路径，换机器时改常量即可）。

## 复现

```bash
# 1) 审计数据：70 位角色的 canon / flaw / fix / P / grade + look 参数
#    已固化在 docs/design/audit.json，可直接改 JSON 再重跑
# 2) 导出现状与概念图
npx vite-node scripts/design-doc/export.ts
# 3) 重新生成 PDF
node scripts/design-doc/make-pdf.mjs   # -> /tmp/bible.pdf
```

HTML 版（`docs/design/lynchian-character-art-bible-v1.html`）是自包含单文件，
含 70 张卡的双图对比、搜索与筛选，可直接在浏览器打开或作为图片服务托管。

## 设计约束（改稿时请遵守）

- 每张卡只允许 **5 色锚点**：肤色 / 发色 / 服装 / 强调 / 主光；主光色同时用于眼虹膜与边框。
- 明暗比 ≥ 3:1；每张必须有 1 个高光点（眼睛、金属、蒸汽或火焰）。
- 所有渐变 / clipPath 的 id 必须以角色 id 为前缀，避免 70 张内联到同一页时串色。
- 背景永远比人物暗 2 档；不许出现纯黑或纯白填充。
