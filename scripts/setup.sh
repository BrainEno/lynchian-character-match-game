#!/usr/bin/env bash
# 一键准备开发环境：安装 npm 依赖、添加所选平台的 Rust 目标、生成移动端工程。
#
# 用法：scripts/setup.sh [--android] [--ios] [--desktop] [--all] [--install]
#   不带平台参数：只安装 npm 依赖（网页端）
#   --android   添加 Android Rust 目标，并生成 src-tauri/gen/android
#   --ios       添加 iOS Rust 目标，并生成 src-tauri/gen/apple（需要 macOS）
#   --desktop   检查桌面端工具链（不生成额外工程）
#   --all       等同于 --android --ios --desktop（iOS 仅在 macOS 上生效）
#   --install   强制重新 npm ci
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

DO_ANDROID=0
DO_IOS=0
DO_DESKTOP=0
FORCE_INSTALL=0

usage() {
  print_help
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --android) DO_ANDROID=1 ;;
    --ios) DO_IOS=1 ;;
    --desktop) DO_DESKTOP=1 ;;
    --all) DO_ANDROID=1; DO_IOS=1; DO_DESKTOP=1 ;;
    --install) FORCE_INSTALL=1 ;;
    -h | --help) usage; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

log "1/3 npm 依赖"
ensure_deps "$FORCE_INSTALL"

if [[ "$DO_DESKTOP" == 1 ]]; then
  log "2/3 桌面端工具链"
  bash "$SCRIPT_DIR/doctor.sh" desktop || warn "桌面端工具链未就绪，见上面的提示"
fi

if [[ "$DO_ANDROID" == 1 ]]; then
  log "2/3 Android：Rust 目标"
  need_cmd rustup "请先安装 Rust：https://rustup.rs"
  run rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
  log "3/3 Android：移动端工程"
  ensure_mobile_project android
fi

if [[ "$DO_IOS" == 1 ]]; then
  if [[ "$(host_os)" != "macos" ]]; then
    warn "iOS 只能在 macOS 上准备，已跳过（当前系统：$(host_os)）"
  else
    log "2/3 iOS：Rust 目标"
    need_cmd rustup "请先安装 Rust：https://rustup.rs"
    run rustup target add aarch64-apple-ios aarch64-apple-ios-sim
    log "3/3 iOS：移动端工程"
    ensure_mobile_project ios
  fi
fi

ok "准备完成。下一步：scripts/doctor.sh 检查环境，然后运行 scripts/dev_web.sh 等脚本"
