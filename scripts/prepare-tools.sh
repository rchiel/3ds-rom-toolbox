#!/usr/bin/env bash
set -euo pipefail

# 在 macOS (arm64 / x64) 或 Linux (x64 / arm64) 上从开源仓库编译 ctrtool、makerom 和 ctrdecrypt
# 并自动放入 src-tauri/resources/bin/<platform>/ 目录。

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

OS_RAW="$(uname -s)"
ARCH_RAW="$(uname -m)"

case "${OS_RAW}" in
  Darwin) OS="macos" ;;
  Linux)  OS="linux" ;;
  *)
    echo "不支持的系统：${OS_RAW}"
    exit 1
    ;;
esac

case "${ARCH_RAW}" in
  arm64|aarch64) ARCH="arm64" ;;
  x86_64|amd64)  ARCH="x64" ;;
  *)
    echo "不支持的架构：${ARCH_RAW}"
    exit 1
    ;;
esac

PLATFORM="${OS}-${ARCH}"
OUT_DIR="${PROJECT_ROOT}/src-tauri/resources/bin/${PLATFORM}"
mkdir -p "${OUT_DIR}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

echo "==> 目标平台：${PLATFORM}"
echo "==> 输出目录：${OUT_DIR}"

echo "==> [1/2] 编译 Project_CTR (ctrtool + makerom)..."
git clone --depth 1 https://github.com/3DSGuy/Project_CTR.git "${TMP_DIR}/Project_CTR"

make -C "${TMP_DIR}/Project_CTR/ctrtool" deps
make -C "${TMP_DIR}/Project_CTR/ctrtool"
CTRTOOL_BIN="$(find "${TMP_DIR}/Project_CTR/ctrtool" -maxdepth 3 -type f -name ctrtool -perm -111 | head -n 1)"
cp "${CTRTOOL_BIN}" "${OUT_DIR}/ctrtool"

make -C "${TMP_DIR}/Project_CTR/makerom" deps
make -C "${TMP_DIR}/Project_CTR/makerom"
MAKEROM_BIN="$(find "${TMP_DIR}/Project_CTR/makerom" -maxdepth 3 -type f -name makerom -perm -111 | head -n 1)"
cp "${MAKEROM_BIN}" "${OUT_DIR}/makerom"

echo "==> [2/2] 编译 shijimasoft/ctrdecrypt (Rust)..."
git clone --depth 1 https://github.com/shijimasoft/ctrdecrypt.git "${TMP_DIR}/ctrdecrypt"
cargo build --release --manifest-path "${TMP_DIR}/ctrdecrypt/Cargo.toml"
cp "${TMP_DIR}/ctrdecrypt/target/release/ctrdecrypt" "${OUT_DIR}/ctrdecrypt"

chmod +x "${OUT_DIR}/ctrtool" "${OUT_DIR}/makerom" "${OUT_DIR}/ctrdecrypt"

echo "==> 完成！已生成："
ls -lh "${OUT_DIR}"
