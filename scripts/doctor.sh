#!/usr/bin/env bash
# 环境体检：检查各平台调试所需的工具链，并给出修复命令。
#
# 用法：scripts/doctor.sh [web|desktop|android|ios|all]    默认 all
#   all 会检查当前系统能够运行的平台（macOS 才检查 iOS）。
#
# 退出码：所选平台存在必需项缺失时为 1，否则为 0。
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

TARGET="${1:-all}"
case "$TARGET" in
  web | desktop | android | ios | all) ;;
  *) die "未知平台：$TARGET（可选 web | desktop | android | ios | all）" ;;
esac

REQUIRED_FAIL=0
pass() { ok "$*"; }
miss() {
  fail "$*"
  REQUIRED_FAIL=$((REQUIRED_FAIL + 1))
}
note() { warn "$*"; }
skip() { printf '%s[SKIP]%s %s\n' "$C_YELLOW" "$C_OFF" "$*"; }
section() { printf '\n%s[%s]%s\n' "$C_BOLD" "$1" "$C_OFF"; }

want() { [[ "$TARGET" == "all" || "$TARGET" == "$1" ]]; }

has_target() { rustup target list --installed 2>/dev/null | grep -qx "$1"; }

# 检查 Rust 目标是否齐全；缺失时给出 rustup 命令
require_targets() {
  local missing=() t
  for t in "$@"; do
    has_target "$t" || missing+=("$t")
  done
  if [[ ${#missing[@]} -eq 0 ]]; then
    pass "Rust 目标已就绪：$*"
  else
    miss "缺少 Rust 目标：${missing[*]}  →  rustup target add ${missing[*]}"
  fi
}

check_node() {
  if has_cmd node; then
    local v
    v="$(node -p process.versions.node)"
    if version_ge "$v" "20.19.0"; then
      pass "Node.js $v（Vite 7 要求 >= 20.19，推荐 22）"
    else
      miss "Node.js $v 过低，需要 >= 20.19（推荐 22：https://nodejs.org）"
    fi
  else
    miss "未安装 Node.js（推荐 22：https://nodejs.org）"
  fi
  if has_cmd npm; then pass "npm $(npm -v)"; else miss "未找到 npm"; fi
  if [[ -d node_modules ]]; then
    pass "npm 依赖已安装"
  else
    note "尚未安装 npm 依赖：运行 scripts/setup.sh"
  fi
}

check_rust() {
  if has_cmd rustc && has_cmd cargo; then
    local rv
    rv="$(rustc --version | awk '{print $2}')"
    if version_ge "$rv" "1.77.2"; then
      pass "Rust $rv（cargo 可用）"
    else
      miss "Rust $rv 过低，需要 >= 1.77.2  →  rustup update stable"
    fi
  else
    miss "未安装 Rust  →  https://rustup.rs"
  fi
}

check_desktop() {
  section "桌面端（Tauri）"
  if [[ "$(host_os)" == "linux" ]]; then
    if has_cmd pkg-config && pkg-config --exists webkit2gtk-4.1 2>/dev/null; then
      pass "Linux：webkit2gtk-4.1 已安装"
    else
      miss "Linux 缺少 WebKitGTK  →  sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf"
    fi
  fi
}

check_android() {
  section "Android（APK）"
  if has_cmd java; then
    local jv
    jv="$(java -version 2>&1 | head -n 1 | sed -E 's/.*version "([0-9]+).*/\1/' || true)"
    if [[ "$jv" =~ ^[0-9]+$ ]] && ((jv >= 17)); then
      pass "JDK $jv"
    else
      miss "JDK 版本无法识别或低于 17（可使用 Android Studio 自带的 JBR）"
    fi
  else
    miss "未安装 JDK 17（可使用 Android Studio 自带的 JBR，并设置 JAVA_HOME）"
  fi

  local sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
  if [[ -n "$sdk" && -d "$sdk" ]]; then
    pass "Android SDK：$sdk"
  else
    miss "未找到 Android SDK  →  安装 Android Studio 后设置 ANDROID_HOME（macOS 通常为 ~/Library/Android/sdk）"
  fi

  if [[ -n "${NDK_HOME:-}" && -d "$NDK_HOME" ]]; then
    pass "NDK：$NDK_HOME"
  elif [[ -n "$sdk" && -d "$sdk/ndk" ]]; then
    miss "未设置 NDK_HOME  →  export NDK_HOME=\"$sdk/ndk/<版本号>\"（可用 ls \"$sdk/ndk\" 查看）"
  else
    miss "未安装 NDK  →  Android Studio → SDK Manager → SDK Tools → NDK (Side by side)"
  fi

  if has_cmd adb; then
    pass "adb 可用（安装到设备、查看日志需要）"
  else
    note "未找到 adb：仅构建 APK 不需要，安装或真机调试需要 platform-tools"
  fi

  if has_cmd rustup; then
    require_targets aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
  else
    miss "未找到 rustup，无法检查 Android Rust 目标  →  https://rustup.rs"
  fi
}

check_ios() {
  section "iOS（需要 macOS）"
  if [[ "$(host_os)" != "macos" ]]; then
    skip "iOS 构建只能在 macOS 上进行（当前系统：$(host_os)）"
    return 0
  fi
  if has_cmd xcodebuild && xcodebuild -version >/dev/null 2>&1; then
    pass "Xcode 可用"
  else
    miss "未找到完整的 Xcode（只安装命令行工具不够）  →  App Store 安装 Xcode 后打开一次，并运行 sudo xcodebuild -runFirstLaunch"
  fi

  if has_cmd pod; then
    pass "CocoaPods $(pod --version 2>/dev/null || echo '')"
  else
    miss "未安装 CocoaPods  →  brew install cocoapods"
  fi

  if has_cmd rustup; then
    require_targets aarch64-apple-ios aarch64-apple-ios-sim
  else
    miss "未找到 rustup，无法检查 iOS Rust 目标  →  https://rustup.rs"
  fi
  note "真机安装：需要在 Xcode 中登录 Apple ID（Personal Team），并在 iPhone 上开启开发者模式"
}

section "基础（所有平台）"
check_node

if want desktop || want android || want ios; then
  section "Rust（桌面端与移动端都需要）"
  check_rust
fi

if want desktop; then check_desktop; fi
if want android; then check_android; fi
if want ios; then check_ios; fi

section "结果"
if [[ "$REQUIRED_FAIL" -eq 0 ]]; then
  ok "所选平台的必需项全部就绪"
  exit 0
fi
fail "缺少 $REQUIRED_FAIL 项必需依赖，请按上面的提示修复后重新运行"
exit 1
