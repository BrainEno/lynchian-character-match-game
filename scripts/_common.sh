#!/usr/bin/env bash
# 公共函数库：由其他脚本 `source` 引入，不要直接执行。
#
# 约定：
#   - 所有脚本都可以从任意目录调用，工作目录会自动切换到仓库根目录。
#   - DRY_RUN=1 时只打印将要执行的命令，不真正执行（用于检查脚本逻辑，或在缺少工具链时演练流程）。

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DRY_RUN="${DRY_RUN:-0}"

cd "$PROJECT_ROOT" || exit 1

if [[ -t 1 ]]; then
  C_RED=$'\033[31m'
  C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'
  C_BOLD=$'\033[1m'
  C_OFF=$'\033[0m'
else
  C_RED=""
  C_GREEN=""
  C_YELLOW=""
  C_BOLD=""
  C_OFF=""
fi

log() { printf '%s==>%s %s\n' "$C_BOLD" "$C_OFF" "$*"; }
ok() { printf '%s[ OK ]%s %s\n' "$C_GREEN" "$C_OFF" "$*"; }
warn() { printf '%s[WARN]%s %s\n' "$C_YELLOW" "$C_OFF" "$*" >&2; }
fail() { printf '%s[FAIL]%s %s\n' "$C_RED" "$C_OFF" "$*" >&2; }
die() {
  fail "$*"
  exit 1
}

# 执行命令；DRY_RUN=1 时只打印
run() {
  printf '  + %s\n' "$*"
  if [[ "$DRY_RUN" == "1" ]]; then
    return 0
  fi
  "$@"
}

has_cmd() { command -v "$1" >/dev/null 2>&1; }

need_cmd() {
  has_cmd "$1" || die "找不到 $1：$2"
}

# 输出 macos / linux / windows / unknown
host_os() {
  case "$(uname -s)" in
    Darwin) echo macos ;;
    Linux) echo linux ;;
    MINGW* | MSYS* | CYGWIN*) echo windows ;;
    *) echo unknown ;;
  esac
}

# 版本比较：version_ge 当前版本 最低版本（依赖 sort -V）
version_ge() {
  printf '%s\n%s\n' "$2" "$1" | sort -V -C 2>/dev/null
}

# 确保 npm 依赖已安装。参数 1 为 1 时强制重新 npm ci。
ensure_deps() {
  local force="${1:-0}"
  need_cmd npm "请先安装 Node.js 22（https://nodejs.org）"
  if [[ "$force" == "1" || ! -d "$PROJECT_ROOT/node_modules" ]]; then
    log "安装 npm 依赖（npm ci）"
    run npm ci
  else
    ok "npm 依赖已安装（如需重装：加 --install）"
  fi
}

# 确保移动端工程已生成（src-tauri/gen/android 或 src-tauri/gen/apple）。
# 参数：android | ios
ensure_mobile_project() {
  local platform="$1" dir
  case "$platform" in
    android) dir="src-tauri/gen/android" ;;
    ios) dir="src-tauri/gen/apple" ;;
    *) die "未知平台：$platform" ;;
  esac
  if [[ -d "$PROJECT_ROOT/$dir" ]]; then
    ok "移动端工程已存在：$dir"
  else
    log "生成 $platform 工程（tauri $platform init）"
    run npx tauri "$platform" init
  fi
}

# 运行环境体检；失败时退出（DRY_RUN=1 时只警告，便于演练）。
# 参数：web | desktop | android | ios | all
preflight() {
  local platform="$1"
  if bash "$SCRIPT_DIR/doctor.sh" "$platform"; then
    return 0
  fi
  if [[ "$DRY_RUN" == "1" ]]; then
    warn "DRY_RUN 模式：忽略上面的环境缺失，只打印命令"
    return 0
  fi
  die "环境检查未通过。请按上面的提示修复，或运行 scripts/doctor.sh $platform 查看详情。"
}

# 读取应用版本号（优先 tauri.conf.json，其次 package.json）
app_version() {
  node -p "require('./src-tauri/tauri.conf.json').version || require('./package.json').version" 2>/dev/null || echo "0.0.0"
}

# 生成 SHA-256 校验文件：sha256_file <文件>，输出 <文件>.sha256（只包含文件名，便于在同一目录校验）
sha256_file() {
  local file="$1" dir base
  dir="$(dirname "$file")"
  base="$(basename "$file")"
  if has_cmd sha256sum; then
    (cd "$dir" && sha256sum "$base" >"$base.sha256")
  else
    (cd "$dir" && shasum -a 256 "$base" >"$base.sha256")
  fi
  ok "SHA-256：$(cut -d' ' -f1 "$file.sha256")"
}

# 输出本机局域网 IP（用于手机访问电脑上的开发服务器），找不到则输出空字符串
lan_ip() {
  case "$(host_os)" in
    macos) ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true ;;
    linux) hostname -I 2>/dev/null | awk '{print $1}' || true ;;
    *) true ;;
  esac
}

# 打印调用脚本开头的连续注释块（作为 --help 输出）
print_help() {
  awk 'NR > 1 && /^#/ && !/shellcheck/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "${BASH_SOURCE[1]}"
}
