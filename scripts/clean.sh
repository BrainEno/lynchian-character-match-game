#!/usr/bin/env bash
# 清理构建产物与缓存。默认只清理 dist/、release/ 与 Vite 缓存。
#
# 用法：scripts/clean.sh [--rust] [--android] [--deps] [--generated] [--all]
#   默认         删除 dist/、release/、node_modules/.vite、node_modules/.vitest
#   --rust       删除 src-tauri/target（Rust 编译缓存，较大；下次编译会很慢）
#   --android    删除 src-tauri/gen/android/app/build（Android 构建中间产物，保留工程）
#   --deps       删除 node_modules（之后需要重新运行 scripts/setup.sh）
#   --generated  删除 src-tauri/gen（移动端工程）。注意：Xcode 中设置的签名 Team 会丢失，需要重新设置。
#   --all        等同于 --rust --android --deps（不包含 --generated）
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

CLEAN_RUST=0
CLEAN_ANDROID=0
CLEAN_DEPS=0
CLEAN_GENERATED=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --rust) CLEAN_RUST=1 ;;
    --android) CLEAN_ANDROID=1 ;;
    --deps) CLEAN_DEPS=1 ;;
    --generated) CLEAN_GENERATED=1 ;;
    --all)
      CLEAN_RUST=1
      CLEAN_ANDROID=1
      CLEAN_DEPS=1
      ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

log "清理默认产物"
run rm -rf "$PROJECT_ROOT/dist" "$PROJECT_ROOT/release" "$PROJECT_ROOT/node_modules/.vite" "$PROJECT_ROOT/node_modules/.vitest"

if [[ "$CLEAN_RUST" == 1 ]]; then
  log "清理 Rust 编译缓存（src-tauri/target）"
  run rm -rf "$PROJECT_ROOT/src-tauri/target"
fi

if [[ "$CLEAN_ANDROID" == 1 ]]; then
  log "清理 Android 构建产物"
  run rm -rf "$PROJECT_ROOT/src-tauri/gen/android/app/build"
fi

if [[ "$CLEAN_DEPS" == 1 ]]; then
  log "删除 node_modules"
  run rm -rf "$PROJECT_ROOT/node_modules"
fi

if [[ "$CLEAN_GENERATED" == 1 ]]; then
  [[ -t 0 ]] || die "--generated 需要在交互终端中运行，以便确认"
  warn "即将删除 src-tauri/gen（移动端工程）。Xcode 中的签名 Team 设置会丢失。"
  read -r -p "输入 yes 确认删除：" answer
  [[ "$answer" == "yes" ]] || die "已取消"
  log "删除 src-tauri/gen"
  run rm -rf "$PROJECT_ROOT/src-tauri/gen"
fi

ok "清理完成"
