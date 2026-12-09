#!/usr/bin/env bash
# 桌面端调试：启动 Tauri 桌面窗口（热更新），或生成桌面安装包。
#
# 用法：scripts/dev_desktop.sh [--build] [--install]
#   默认     tauri dev：打开桌面窗口，前端修改会热更新，Rust 修改会自动重新编译
#   --build  tauri build：生成发行版安装包（输出在 src-tauri/target/release/bundle/）
#   --install  强制重新 npm ci
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

BUILD=0
FORCE_INSTALL=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --build) BUILD=1 ;;
    --install) FORCE_INSTALL=1 ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

preflight desktop
ensure_deps "$FORCE_INSTALL"

# Rust 出错时打印完整回溯，便于调试
export RUST_BACKTRACE="${RUST_BACKTRACE:-1}"

if [[ "$BUILD" == 1 ]]; then
  log "生成桌面安装包（tauri build）"
  run npm run desktop:build
  ok "安装包位于 src-tauri/target/release/bundle/"
else
  log "启动桌面调试窗口（tauri dev）"
  run npm run desktop:dev
fi
