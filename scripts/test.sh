#!/usr/bin/env bash
# 运行单元测试（Vitest）。
#
# 用法：scripts/test.sh [--watch] [关键字] [-- 其他 vitest 参数]
#   scripts/test.sh                 运行全部测试
#   scripts/test.sh solver          只运行文件路径包含 solver 的测试（例如 src/__tests__/solver.test.ts）
#   scripts/test.sh --watch game    监听模式：修改后自动重跑 game 相关测试
set -euo pipefail
# shellcheck source=scripts/_common.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

WATCH=0
FILTER=()
EXTRA=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --watch | -w) WATCH=1 ;;
    --)
      shift
      EXTRA=("$@")
      break
      ;;
    -h | --help) print_help; exit 0 ;;
    -*) die "未知参数：$1（用 --help 查看用法）" ;;
    *) FILTER+=("$1") ;;
  esac
  shift
done

ensure_deps 0

if [[ "$WATCH" == 1 ]]; then
  log "监听模式运行测试"
  run npx vitest --watch ${FILTER[@]+"${FILTER[@]}"} ${EXTRA[@]+"${EXTRA[@]}"}
else
  log "运行测试"
  run npx vitest run ${FILTER[@]+"${FILTER[@]}"} ${EXTRA[@]+"${EXTRA[@]}"}
fi
