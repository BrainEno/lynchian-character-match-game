#!/usr/bin/env bash
# iOS 调试（仅 macOS）：通过 tauri 在模拟器或真机上运行并热更新。
#
# 用法：scripts/dev_ios.sh [--xcode] [--install] [-- <额外参数，原样传给 tauri ios dev>]
#   默认      tauri ios dev：列出可用设备，选择模拟器或已连接的 iPhone 后运行
#   --xcode   只打开 Xcode 工程（src-tauri/gen/apple），不编译、不运行
#   --install 强制重新 npm ci
#
# 真机前提：
#   - Xcode 里已登录 Apple ID，并在 Signing & Capabilities 中选择 Personal Team
#   - iPhone 已开启开发者模式，并信任这台 Mac
# 注意：用个人 Apple ID 签名的应用 7 天后失效，需要重新运行本脚本安装。
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

OPEN_XCODE=0
FORCE_INSTALL=0
EXTRA=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --xcode) OPEN_XCODE=1 ;;
    --install) FORCE_INSTALL=1 ;;
    --)
      shift
      EXTRA=("$@")
      break
      ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

if [[ "$(host_os)" != "macos" ]]; then
  die "iOS 调试只能在 macOS 上进行（当前系统：$(host_os)）"
fi

preflight ios
ensure_deps "$FORCE_INSTALL"
ensure_mobile_project ios

if [[ "$OPEN_XCODE" == 1 ]]; then
  XCPROJ="$(find "$PROJECT_ROOT/src-tauri/gen/apple" -maxdepth 2 -name '*.xcodeproj' | head -n 1 || true)"
  [[ -n "$XCPROJ" ]] || die "没有找到 .xcodeproj，请先运行 scripts/setup.sh --ios"
  log "打开 Xcode：$XCPROJ"
  run open "$XCPROJ"
  exit 0
fi

export RUST_BACKTRACE="${RUST_BACKTRACE:-1}"
log "启动 iOS 调试（tauri ios dev）"
run npx tauri ios dev ${EXTRA[@]+"${EXTRA[@]}"}
