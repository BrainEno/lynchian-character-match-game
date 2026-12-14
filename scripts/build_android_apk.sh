#!/usr/bin/env bash
# 构建 Android 调试版 APK（使用 Android 调试证书签名，可直接侧载安装，不用于上架）。
#
# 用法：scripts/build_android_apk.sh [--abi aarch64|all] [--output-dir DIR] [--clean] [--install]
#   --abi         只构建某个 CPU 架构（aarch64 适用于大多数现代手机，速度快）；默认 all（通用 APK，体积大）
#   --output-dir  输出目录，默认 release/android
#   --clean       构建前删除 src-tauri/gen/android/app/build
#   --install     构建完成后用 adb 安装到已连接的设备（等同 dev_android.sh --install）
#
# 输出：release/android/red-room-link-<版本>-debug[-<架构>].apk 及同名 .sha256 校验文件
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

ABI=""
OUTPUT_DIR="$PROJECT_ROOT/release/android"
CLEAN=0
INSTALL=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --abi)
      [[ $# -ge 2 ]] || die "--abi 缺少参数"
      case "$2" in
        aarch64 | armv7 | i686 | x86_64) ABI="$2" ;;
        all) ABI="" ;;
        *) die "--abi 只接受 aarch64 | armv7 | i686 | x86_64 | all" ;;
      esac
      shift
      ;;
    --output-dir)
      [[ $# -ge 2 ]] || die "--output-dir 缺少参数"
      OUTPUT_DIR="$2"
      shift
      ;;
    --clean) CLEAN=1 ;;
    --install) INSTALL=1 ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

preflight android
ensure_deps 0
ensure_mobile_project android

if [[ "$CLEAN" == 1 ]]; then
  log "清理上一次的 Android 构建产物"
  run rm -rf "$PROJECT_ROOT/src-tauri/gen/android/app/build"
fi

log "构建调试版 APK（tauri android build --debug --apk${ABI:+ --target $ABI}）"
ARGS=(tauri android build --debug --apk)
if [[ -n "$ABI" ]]; then
  ARGS+=(--target "$ABI")
fi
run npx "${ARGS[@]}"

if [[ "$DRY_RUN" == "1" ]]; then
  ok "DRY_RUN：未生成 APK，跳过复制与校验"
  exit 0
fi

# 查找本次生成的调试 APK；若有多个，优先选择通用版（universal）
APK_FILES="$(find "$PROJECT_ROOT/src-tauri/gen/android" -path '*outputs/apk*' -name '*.apk' -type f 2>/dev/null | grep -i debug || true)"
[[ -n "$APK_FILES" ]] || die "构建结束但没有找到调试 APK（查找目录：src-tauri/gen/android/app/build/outputs/apk）"
APK_SRC="$(printf '%s\n' "$APK_FILES" | grep -i universal | head -n 1 || true)"
if [[ -z "$APK_SRC" ]]; then
  APK_SRC="$(printf '%s\n' "$APK_FILES" | head -n 1)"
fi

VERSION="$(app_version)"
SUFFIX=""
if [[ -n "$ABI" ]]; then
  SUFFIX="-$ABI"
fi
mkdir -p "$OUTPUT_DIR"
DEST="$OUTPUT_DIR/red-room-link-$VERSION-debug$SUFFIX.apk"
cp -f "$APK_SRC" "$DEST"
sha256_file "$DEST"

ok "APK 已生成：$DEST"
log "安装到手机：scripts/dev_android.sh --install（需要 USB 调试已开启）"

if [[ "$INSTALL" == 1 ]]; then
  bash "$SCRIPT_DIR/dev_android.sh" --install-apk "$DEST"
fi
