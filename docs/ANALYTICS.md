# 第一方流量与来源分析（Netlify）

本项目的流量统计方案参考自 `sureshot-archive`：完全基于 **Netlify Functions + Netlify Blobs**，不依赖 Google Analytics 等第三方跟踪脚本，不落盘原始 IP 或 User-Agent，也不使用 Cookie。

## 如何启用

1. 将本仓库连接到 Netlify（会自动读取 `netlify.toml`）。
2. 在 Netlify 后台 → **Site configuration → Environment variables** 中添加：
   - `ADMIN_TOKEN`：一串足够长的随机字符串（仅勾 **Functions** scope，建议只放在 Production）。
3. 部署完成后，访问 **`https://你的域名/?admin=1`**（或 `#/admin`），输入 `ADMIN_TOKEN` 即可查看专属流量后台。

## 统计维度

- 总浏览量 / 独立访客（按每季度轮换盐的 HMAC-SHA256 伪名去重）/ 今日浏览 / 日均 / 90 天滚动保留
- 来源主机（`referrer` host，如 `github.com`、`x.com`、`(direct)`、`(internal)`）
- 渠道标签（`?utm_source=...`）
- 国家 / 地区代码（仅来自 Netlify 边缘节点 `context.geo.country.code`）
- 界面语言（`zh` / `en`）与页面/模式路径（`/`, `/levels`, `/gallery`, `/dossier`, `/quiz`, `/memory`）
- 支持导出 CSV（UTF-8 BOM，防表格公式注入）和一键清空数据

## 隐私说明

- 浏览器开启 `DNT: 1` 或 `Global Privacy Control` 时静默跳过上报。
- 本地开发（`localhost` / `127.0.0.1`）不会上报。
- 原始 IP 与 User-Agent 仅在服务端内存用于生成单向哈希后立即丢弃。
