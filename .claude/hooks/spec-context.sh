#!/usr/bin/env bash
# セッション開始時に、いまのブランチの spec の状態と次のタスクをコンテキストに入れる（SessionStart）
ROOT="${CLAUDE_PROJECT_DIR:-$PWD}"
[ -f "$ROOT/.claude/spec/spec-trace.py" ] || exit 0
[ -d "$ROOT/specs" ] || exit 0
cd "$ROOT" && python3 .claude/spec/spec-trace.py --active 2>/dev/null || true
exit 0
