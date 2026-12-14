#!/usr/bin/env bash
# 网页端调试：启动 Vite 开发服务器（热更新），或用生产构建做离线验证。
#
# 用法：scripts/dev_web.sh [--prod] [--port 5173] [--install]
#   默认    Vite 开发服务器，监听 0.0.0.0，同一 Wi-Fi 下的手机可用终端打印的地址访问
#   --prod  先构建单文件产物（dist/index.html），再用 vite preview 启动，
#           用于验证生产构建、Service Worker 缓存与离线可玩性
#   --port  端口，默认 5173（被占用时直接报错，不会自动换端口）
#   --install  强制重新 npm ci
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

PROD=0
PORT=5173
FORCE_INSTALL=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --prod) PROD=1 ;;
    --port)
      [[ $# -ge 2 ]] || die "--port 缺少参数"
      PORT="$2"
      shift
      ;;
    --install) FORCE_INSTALL=1 ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

[[ "$PORT" =~ ^[0-9]+$ ]] || die "--port 必须是数字：$PORT"

preflight web
ensure_deps "$FORCE_INSTALL"

if [[ "$PROD" == 1 ]]; then
  log "构建生产版本"
  run npm run build
  log "启动生产预览（vite preview）：http://localhost:$PORT"
  run npm run preview -- --host 0.0.0.0 --port "$PORT" --strictPort
else
  log "启动开发服务器（热更新）：http://localhost:$PORT"
  run npm run dev -- --host 0.0.0.0 --port "$PORT" --strictPort
fi

IP="$(lan_ip)"
if [[ -n "$IP" ]]; then
  log "手机同一 Wi-Fi 下访问：http://$IP:$PORT"
fi
