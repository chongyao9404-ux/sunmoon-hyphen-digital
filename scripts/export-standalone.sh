#!/usr/bin/env bash
# 將 smartbite 儲存庫中的 sunmoon-digital/ 資料夾（含提交歷史）推送到獨立儲存庫。
# 用法（在 smartbite 儲存庫根目錄執行）：
#   bash sunmoon-digital/scripts/export-standalone.sh <新儲存庫 URL> [來源分支]
# 只在暫存資料夾操作，不會修改目前儲存庫的任何分支或設定。
set -euo pipefail

TARGET_URL="${1:?請提供新儲存庫網址，例如 https://github.com/chongyao9404-ux/sunmoon-digital.git}"
SOURCE_BRANCH="${2:-claude/geo-website-design-lvsjfl}"
SRC_REPO="$(git rev-parse --show-toplevel)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

git clone --quiet --branch "$SOURCE_BRANCH" "$SRC_REPO" "$WORK/src"
cd "$WORK/src"
git subtree split --prefix=sunmoon-digital -b standalone >/dev/null
git push "$TARGET_URL" standalone:main
echo "完成：已推送到 $TARGET_URL 的 main 分支"
