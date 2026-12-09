#!/usr/bin/env bash
# 构建 iOS 调试版本（仅 macOS）。
#
# 用法：scripts/build_ios.sh [--simulator | --device]
#   --simulator（默认）编译 iOS 模拟器的调试版本，不需要签名，与 CI 使用的命令相同，适合检查编译是否通过。
#   --device   生成真机工程并打开 Xcode：在 Xcode 中选择 Personal Team 签名后，连接 iPhone 点击 Run 即可安装。
#              （个人免费 Apple ID 签名的应用 7 天后失效，到期后需要重新安装。）
#
# 说明：本项目不做 App Store / TestFlight 分发。iOS 的 .ipa 需要在 Xcode 的 Organizer 中导出，
#       个人免费账号的导出受限，因此真机安装统一走 Xcode Run。
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

MODE="simulator"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --simulator) MODE="simulator" ;;
    --device) MODE="device" ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

if [[ "$(host_os)" != "macos" ]]; then
  die "iOS 构建只能在 macOS 上进行（当前系统：$(host_os)）"
fi

preflight ios
ensure_deps 0
ensure_mobile_project ios

case "$MODE" in
  simulator)
    log "编译 iOS 模拟器调试版（不签名）"
    run npx tauri ios build --debug --target aarch64-sim
    ok "模拟器版本编译完成"
    ;;
  device)
    log "生成真机工程并打开 Xcode（tauri ios build --debug --open）"
    run npx tauri ios build --debug --open
    ok "请在 Xcode 中：选择 App 目标 → Signing & Capabilities → Team 选择 Personal Team → 连接 iPhone → Run"
    ;;
esac
