#!/usr/bin/env bash
# Android 调试：在真机或模拟器上运行、安装 APK、查看日志。
#
# 用法：scripts/dev_android.sh [--run | --build | --install | --logs] [--host] [--abi aarch64|all]
#   --run      （默认）tauri android dev：在已连接的设备上运行并热更新；加 --host 让手机能访问电脑上的 Vite
#   --build    只构建调试 APK（等同 scripts/build_android_apk.sh）
#   --install  构建 APK 并用 adb install -r 安装到已连接的设备
#   --logs     实时查看 WebView 与 Rust 日志（adb logcat，best effort，按标签过滤）
#   --install-apk <文件>  内部使用：直接安装指定 APK
#
# 手机准备：开启开发者选项 → USB 调试；首次连接时在手机上允许调试授权。
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

MODE="run"
HOST_FLAG=0
ABI=""
APK_PATH=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --run) MODE="run" ;;
    --build) MODE="build" ;;
    --install) MODE="install" ;;
    --logs) MODE="logs" ;;
    --install-apk)
      [[ $# -ge 2 ]] || die "--install-apk 缺少文件参数"
      MODE="install-apk"
      APK_PATH="$2"
      shift
      ;;
    --host) HOST_FLAG=1 ;;
    --abi)
      [[ $# -ge 2 ]] || die "--abi 缺少参数"
      ABI="$2"
      shift
      ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

# 检查已连接的设备（状态为 device 的才可用）
connected_devices() {
  adb devices 2>/dev/null | awk 'NR > 1 && $2 == "device" {print $1}'
}

require_device() {
  need_cmd adb "请安装 Android platform-tools，并把它加入 PATH（Android Studio → SDK Manager → Platform-Tools）"
  local count
  count="$(connected_devices | wc -l | tr -d ' ')"
  if [[ "$count" -eq 0 ]]; then
    if [[ "$DRY_RUN" == "1" ]]; then
      warn "DRY_RUN：未检测到设备（演练模式继续）"
      return 0
    fi
    die "没有检测到已授权的设备。请连接手机并在手机上允许 USB 调试，然后运行 adb devices 确认状态为 device。"
  fi
  ok "已连接 $count 台设备"
}

install_apk() {
  local apk="$1"
  [[ -f "$apk" || "$DRY_RUN" == "1" ]] || die "APK 不存在：$apk"
  require_device
  log "安装 $(basename "$apk")"
  run adb install -r "$apk"
  ok "安装完成。在手机上打开「红房间连连看」即可游玩"
}

case "$MODE" in
  run)
    preflight android
    ensure_deps 0
    ensure_mobile_project android
    require_device
    ARGS=(tauri android dev)
    if [[ "$HOST_FLAG" == 1 ]]; then
      ARGS+=(--host)
    fi
    log "在设备上运行调试版（tauri android dev）"
    export RUST_BACKTRACE="${RUST_BACKTRACE:-1}"
    run npx "${ARGS[@]}"
    ;;
  build)
    ARGS=()
    if [[ -n "$ABI" ]]; then
      ARGS+=(--abi "$ABI")
    fi
    run bash "$SCRIPT_DIR/build_android_apk.sh" "${ARGS[@]}"
    ;;
  install)
    ARGS=()
    if [[ -n "$ABI" ]]; then
      ARGS+=(--abi "$ABI")
    fi
    bash "$SCRIPT_DIR/build_android_apk.sh" "${ARGS[@]}"
    VERSION="$(app_version)"
    SUFFIX=""
    if [[ -n "$ABI" ]]; then
      SUFFIX="-$ABI"
    fi
    install_apk "$PROJECT_ROOT/release/android/red-room-link-$VERSION-debug$SUFFIX.apk"
    ;;
  install-apk)
    install_apk "$APK_PATH"
    ;;
  logs)
    require_device
    log "实时日志（Ctrl-C 退出）"
    run adb logcat -v time RustStdoutStderr:V RustStdout:V RustStderr:V chromium:V WebView:V Tauri:V '*:S'
    ;;
esac
