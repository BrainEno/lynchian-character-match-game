#!/usr/bin/env bash
# 检查应用标识（bundle identifier）：格式是否合法，以及已生成的 Android / iOS 工程是否与之一致。
#
# 用法：scripts/check_identifiers.sh
#
# 为什么需要：Android 的 applicationId 不允许连字符；修改 tauri.conf.json 的 identifier 后，
# 已经生成的 src-tauri/gen 工程不会自动更新，必须重新生成（scripts/clean.sh --generated 后 scripts/setup.sh）。
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

need_cmd node "用于读取 tauri.conf.json"
IDENT="$(node -p "require('./src-tauri/tauri.conf.json').identifier")"
# 每段以字母开头，只含字母与数字，段之间用 . 分隔（Android 与 iOS 都接受的子集）
REGEX='^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z][A-Za-z0-9]*)+$'

STATUS=0

if [[ "$IDENT" =~ $REGEX ]]; then
  ok "identifier 格式合法：$IDENT"
else
  fail "identifier 格式不合法：$IDENT（每段以字母开头、只含字母数字、用 . 分隔，不能有连字符）"
  STATUS=1
fi

if [[ -d "$PROJECT_ROOT/src-tauri/gen/android" ]]; then
  if grep -rqs "\"$IDENT\"" "$PROJECT_ROOT/src-tauri/gen/android" 2>/dev/null; then
    ok "Android 工程与 identifier 一致"
  else
    fail "Android 工程（src-tauri/gen/android）中找不到 $IDENT：请运行 scripts/clean.sh --generated，再运行 scripts/setup.sh --android"
    STATUS=1
  fi
else
  warn "尚未生成 Android 工程，跳过 Android 一致性检查"
fi

if [[ -d "$PROJECT_ROOT/src-tauri/gen/apple" ]]; then
  if grep -rqs "$IDENT" "$PROJECT_ROOT/src-tauri/gen/apple" 2>/dev/null; then
    ok "iOS 工程与 identifier 一致"
  else
    fail "iOS 工程（src-tauri/gen/apple）中找不到 $IDENT：请运行 scripts/clean.sh --generated，再运行 scripts/setup.sh --ios"
    STATUS=1
  fi
else
  warn "尚未生成 iOS 工程，跳过 iOS 一致性检查"
fi

exit "$STATUS"
