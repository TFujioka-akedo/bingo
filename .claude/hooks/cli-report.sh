#!/usr/bin/env bash
# CLI の最後の報告をファイルに保存する（Stop）。チャット側の Claude がこれを読むので、コピー&ペーストが要らない。
#   保存先: ~/akedo/local/cli-reports/<プロジェクト名>/latest.md（履歴は history/ に日時つきで残す）
ROOT="${CLAUDE_PROJECT_DIR:-$PWD}"
BASE="$(cd "$ROOT/.." 2>/dev/null && pwd)"
[ -d "$BASE/.claude-shared" ] || exit 0
OUT="$BASE/local/cli-reports/$(basename "$ROOT")"
mkdir -p "$OUT/history" 2>/dev/null || exit 0
python3 "$(dirname "$0")/cli-report.py" "$ROOT" "$OUT" 2>/dev/null
exit 0
