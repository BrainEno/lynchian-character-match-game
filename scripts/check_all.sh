#!/usr/bin/env bash
# 一键质量检查，与 CI 的检查项一致：类型检查、单元测试、生产构建、脚本静态检查、Rust 编译检查、标识检查。
#
# 用法：scripts/check_all.sh [--skip-rust] [--skip-shell]
#   --skip-rust   跳过 cargo check（没有安装 Rust 或 Linux 缺少 WebKitGTK 时使用）
#   --skip-shell  跳过 shellcheck
#
# 所有步骤都会执行，最后汇总；任何一步失败则退出码为 1。
set -uo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

SKIP_RUST=0
SKIP_SHELL=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-rust) SKIP_RUST=1 ;;
    --skip-shell) SKIP_SHELL=1 ;;
    -h | --help) print_help; exit 0 ;;
    *) die "未知参数：$1（用 --help 查看用法）" ;;
  esac
  shift
done

ensure_deps 0

RESULTS=()
FAILED=0

# step <名称> <命令...>：运行一步并记录结果
step() {
  local name="$1"
  shift
  log "$name"
  if "$@"; then
    RESULTS+=("PASS|$name")
  else
    RESULTS+=("FAIL|$name")
    FAILED=$((FAILED + 1))
  fi
}

skipped() {
  warn "跳过：$1"
  RESULTS+=("SKIP|$1")
}

step "类型检查（tsc）" npm run typecheck
step "单元测试（vitest）" npm test
step "生产构建（vite build）" npm run build

if [[ "$SKIP_SHELL" == 1 ]]; then
  skipped "脚本静态检查（--skip-shell）"
elif has_cmd shellcheck; then
  step "脚本静态检查（shellcheck）" shellcheck -x "$SCRIPT_DIR"/*.sh
else
  skipped "脚本静态检查（未安装 shellcheck：brew install shellcheck）"
fi

if [[ "$SKIP_RUST" == 1 ]]; then
  skipped "Rust 编译检查（--skip-rust）"
elif has_cmd cargo; then
  step "Rust 编译检查（cargo check）" cargo check --manifest-path src-tauri/Cargo.toml
else
  skipped "Rust 编译检查（未安装 Rust，见 scripts/doctor.sh）"
fi

step "应用标识检查" bash "$SCRIPT_DIR/check_identifiers.sh"

printf '\n%s汇总%s\n' "$C_BOLD" "$C_OFF"
for r in "${RESULTS[@]}"; do
  status="${r%%|*}"
  name="${r#*|}"
  case "$status" in
    PASS) ok "$name" ;;
    FAIL) fail "$name" ;;
    SKIP) printf '%s[SKIP]%s %s\n' "$C_YELLOW" "$C_OFF" "$name" ;;
  esac
done

if [[ "$FAILED" -gt 0 ]]; then
  die "有 $FAILED 项检查失败，请查看上面的输出"
fi
ok "全部检查通过"
