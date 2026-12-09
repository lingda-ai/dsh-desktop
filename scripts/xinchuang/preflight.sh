#!/bin/sh
# 信创环境预检：在目标机器（麒麟 / 统信 / 中科方德 + 海光 / 兆芯 / 鲲鹏 / 飞腾）上运行，
# 输出「能不能装、装完缺什么」。只读，不安装、不改系统。
#
#   sh scripts/xinchuang/preflight.sh            人类可读
#   sh scripts/xinchuang/preflight.sh --json     JSON（给验收报告用）
#
# 退出码：0 全部通过；1 有阻塞项；2 只读探测被权限挡住。

set -u

JSON=0
[ "${1:-}" = "--json" ] && JSON=1

FAIL=0
WARN=0
ROWS=""

# level|item|value|advice
add() {
  level=$1; item=$2; value=$3; advice=$4
  case "$level" in
    BLOCK) FAIL=$((FAIL + 1)) ;;
    WARN) WARN=$((WARN + 1)) ;;
  esac
  ROWS="${ROWS}${level}|${item}|${value}|${advice}
"
}

os_name=$(sed -n 's/^PRETTY_NAME="\(.*\)"/\1/p' /etc/os-release 2>/dev/null | head -1)
[ -n "$os_name" ] || os_name=$(uname -s)
arch=$(uname -m)
kernel=$(uname -r)

smbios_vendor=$(cat /sys/class/dmi/id/sys_vendor 2>/dev/null || echo unknown)
cpu_model=$(sed -n 's/^model name.*: \(.*\)/\1/p' /proc/cpuinfo 2>/dev/null | head -1)
[ -n "$cpu_model" ] || cpu_model=$(sed -n 's/^CPU part.*: \(.*\)/\1/p' /proc/cpuinfo 2>/dev/null | head -1)

# 1. 架构：只有 x86_64 在当前打包目标内
case "$arch" in
  x86_64|amd64)
    add OK "CPU 架构" "$arch" "在打包白名单内（linux-x64）"
    ;;
  aarch64|arm64)
    add BLOCK "CPU 架构" "$arch" "当前发布物不支持 arm64：需先做能力表改造与本机构建（见 docs/xinchuang-adaptation.zh.md B 档）"
    ;;
  loongarch64|mips64)
    add BLOCK "CPU 架构" "$arch" "不支持：Electron 无对应官方构建"
    ;;
  *)
    add BLOCK "CPU 架构" "$arch" "未知架构，先确认内核与 Electron 支持情况"
    ;;
esac

# 2. glibc：Electron 45 有下限要求，低于下限直接起不来
glibc=$(ldd --version 2>/dev/null | head -1 | awk '{print $NF}')
glibc_major=$(printf '%s' "$glibc" | cut -d. -f1)
glibc_minor=$(printf '%s' "$glibc" | cut -d. -f2)
if [ -z "$glibc" ]; then
  add BLOCK "glibc 版本" "未知" "无法执行 ldd --version，无法判断 Electron 能否启动"
elif [ "${glibc_major:-0}" -lt 2 ] || { [ "${glibc_major:-0}" -eq 2 ] && [ "${glibc_minor:-0}" -lt 28 ]; }; then
  add BLOCK "glibc 版本" "$glibc" "低于 2.28，Electron 45 大概率无法启动；需降 Electron 大版本或换运行时"
elif [ "${glibc_major:-0}" -eq 2 ] && [ "${glibc_minor:-0}" -lt 31 ]; then
  add WARN "glibc 版本" "$glibc" "2.28–2.30 区间：必须实机启动验证，静态检查不足以下结论"
else
  add OK "glibc 版本" "$glibc" "满足下限，仍以实机启动为准"
fi

# 3. 内核与 Landlock（Agent 命令执行的沙箱兜底）
k_major=$(printf '%s' "$kernel" | cut -d. -f1)
k_minor=$(printf '%s' "$kernel" | cut -d. -f2)
if [ "${k_major:-0}" -gt 5 ] || { [ "${k_major:-0}" -eq 5 ] && [ "${k_minor:-0}" -ge 13 ]; }; then
  add OK "内核版本" "$kernel" "支持 Landlock（>=5.13），沙箱可用"
else
  add WARN "内核版本" "$kernel" "低于 5.13，Landlock 不可用；需确认 bwrap 是否可用，否则 Agent 命令执行只能降级到 Safe Mode 策略"
fi

# 4. bwrap：没有 Landlock 时的另一条沙箱路径
if command -v bwrap >/dev/null 2>&1; then
  add OK "bwrap" "$(command -v bwrap)" "可用，沙箱有第二条路径"
else
  add WARN "bwrap" "未安装" "无 bwrap 时依赖 Landlock；两者都没有，则命令沙箱需人工确认"
fi

# 5. 桌面运行库：缺任何一个都起不来窗口
check_lib() {
  lib=$1; label=$2
  if ldconfig -p 2>/dev/null | grep -q "$lib"; then
    add OK "运行库 $label" "已存在" "—"
  else
    add BLOCK "运行库 $label" "缺失" "从系统源安装后再试：$label"
  fi
}
check_lib "libgtk-3" "GTK3"
check_lib "libnss3" "NSS"
check_lib "libasound" "ALSA"

# 6. 图形会话：无 X/Wayland 时窗口起不来
if [ -n "${DISPLAY:-}" ] || [ -n "${WAYLAND_DISPLAY:-}" ]; then
  add OK "图形会话" "${WAYLAND_DISPLAY:-}${DISPLAY:-}" "有会话，可直接启动"
else
  add WARN "图形会话" "无 DISPLAY / WAYLAND_DISPLAY" "当前是纯命令行会话，需在有桌面的会话里复测"
fi

# 7. 磁盘与内存
avail_mb=$(df -Pm / 2>/dev/null | awk 'NR==2 {print $4}')
if [ -n "$avail_mb" ] && [ "$avail_mb" -lt 3000 ]; then
  add WARN "根分区可用空间" "${avail_mb}MB" "安装包与运行时解压需要约 3GB，建议清理后再装"
else
  add OK "根分区可用空间" "${avail_mb:-未知}MB" "—"
fi
mem_mb=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo 2>/dev/null)
if [ -n "$mem_mb" ] && [ "$mem_mb" -lt 4000 ]; then
  add WARN "内存" "${mem_mb}MB" "低于 4GB 时大模型会话与 Office 转换会吃力"
else
  add OK "内存" "${mem_mb:-未知}MB" "—"
fi

# 8. 出网：只影响在线模型与插件市场，不影响离线使用
if command -v curl >/dev/null 2>&1; then
  if curl -sS -m 8 -o /dev/null -w '%{http_code}' https://api.deepseek.com >/dev/null 2>&1; then
    add OK "模型服务连通" "可访问" "在线模型可用；内网部署需配置代理或私有网关"
  else
    add WARN "模型服务连通" "不可访问" "离线可用，但需配置私有模型网关地址后才能对话"
  fi
else
  add WARN "出网探测" "缺少 curl" "跳过；请在验收表里手工记录"
fi

# 9. 是否已有实例在跑（避免装完以为没生效）
if pgrep -x "dsh-desktop" >/dev/null 2>&1; then
  add WARN "运行中实例" "检测到 dsh-desktop 进程" "装新版前先完全退出，包括托盘与后台 Host"
else
  add OK "运行中实例" "无" "—"
fi

# 输出
if [ "$JSON" -eq 1 ]; then
  printf '{"os":"%s","arch":"%s","kernel":"%s","vendor":"%s","cpu":"%s","blocking":%d,"warning":%d,"checks":[' \
    "$os_name" "$arch" "$kernel" "$smbios_vendor" "$cpu_model" "$FAIL" "$WARN"
  first=1
  printf '%s' "$ROWS" | while IFS='|' read -r level item value advice; do
    [ -n "${item:-}" ] || continue
    [ "$first" -eq 1 ] || printf ','
    first=0
    printf '{"level":"%s","item":"%s","value":"%s","advice":"%s"}' "$level" "$item" "$value" "$advice"
  done
  printf ']}\n'
else
  echo "信创预检 · $os_name · $arch · kernel $kernel"
  echo "整机：$smbios_vendor${cpu_model:+ / $cpu_model}"
  echo
  printf '%-6s %-22s %-32s %s\n' 结论 项目 实测 建议
  printf '%s' "$ROWS" | while IFS='|' read -r level item value advice; do
    [ -n "${item:-}" ] || continue
    printf '%-6s %-22s %-32s %s\n' "$level" "$item" "$value" "$advice"
  done
  echo
  if [ "$FAIL" -gt 0 ]; then
    echo "结论：有 $FAIL 项阻塞、$WARN 项待确认——先处理阻塞项，不要直接装。"
  elif [ "$WARN" -gt 0 ]; then
    echo "结论：无阻塞项，$WARN 项待实机确认——可以装，装完按验收表逐项打勾。"
  else
    echo "结论：预检全过，可以装。"
  fi
fi

[ "$FAIL" -eq 0 ] || exit 1
exit 0
