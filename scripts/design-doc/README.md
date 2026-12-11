# 林奇角色美术圣经 · 生成流程（v2）

产出：`docs/design/lynchian-character-art-bible-v2.{pdf,html}` + `docs/design/audit.json`

## 文件

| 文件 | 作用 |
| --- | --- |
| `look.ts` | **Lynchian Portrait Standard v2** 参数化渲染器：7 骨相 × 12 发型 × 12 服装 × 6 背景，外加逐角色微调（iris / edge / dim / scale / drop / jaw / crack / masklow / machine / plastic / forehead） |
| `render.tsx` | 把现有 70 张立绘（`src/art/*`）导出为自包含 SVG |
| `export.ts` | 导出现状图 + 概念图 data-URI 到 `/tmp/uris.json`，并**自检 70 张现状图与 70 张概念图内容哈希全唯一** |
| `make-pdf.mjs` | canvas 渲染 13 页 A4（CJK 字体走 Noto Sans/Serif SC 的 400/500/600/700 实例），pdf-lib 组装 |

## 两个必须记住的教训

1. **PDF 图片缓存不能用 URI 尾部做键。** v1 用 `uri.slice(-60)`，而 70 张现状图结尾完全相同（`fill="url(#g-vig)"></rect></svg>`），
   导致第一张库珀被复用给所有角色。现在用完整内容的 SHA-1，并在 `export.ts` 里断言唯一性。
2. **不要为了「统一」而全量重画。** v2 只重做 `audit.json` 里 `redo: true` 的 9 位，
   其余角色写 `why` 说明保留理由；`redo:false` + `why` 里带「精修」的是下一轮再调 3–5 个字段的对象。

## 依赖（不进 package.json）

```bash
npm i --no-save sharp @napi-rs/canvas pdf-lib
```

字体：`/tmp/fonts/` 下需要
`NotoSansCJKsc.ttf`(400) / `NotoSansSC-Medium.ttf`(500) / `NotoSansSC-Bold.ttf`(700) /
`NotoSerifCJKsc.ttf`(400) / `NotoSerifSC-SemiBold.ttf`(600) / `NotoSerifSC-Bold.ttf`(700)。
（从 notofonts/noto-cjk 的 `android/NotoSansCJK-wght-400-900.ttf.ttc` 用 fontTools `instantiateVariableFont` 解出对应字重。）

## 复现

```bash
npx vite-node scripts/design-doc/export.ts   # -> /tmp/uris.json（含唯一性自检）
node scripts/design-doc/make-pdf.mjs          # -> /tmp/bible-v2.pdf（13 页）
```
