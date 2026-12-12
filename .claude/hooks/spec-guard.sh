#!/usr/bin/env bash
# 未承認（status: draft）の spec のブランチで、実装ファイルの編集を止める（PreToolUse: Edit / Write）
# ブランチ名の 3 桁の番号（feat/003-xxx）で specs/003-*/spec.md を探す。番号の無いブランチ・spec の無いリポジトリでは何もしない
INPUT=$(cat -)
FILE_PATH=$(printf '%s' "$INPUT" | python3 -c "
import sys, json
try: print(json.load(sys.stdin).get('tool_input', {}).get('file_path', ''))
except Exception: print('')
" 2>/dev/null || echo "")
[ -z "$FILE_PATH" ] && exit 0

# まだ無いディレクトリへの新規作成でも動くよう、実在する親までさかのぼる
DIR="$(dirname "$FILE_PATH")"
while [ ! -d "$DIR" ] && [ "$DIR" != "/" ] && [ "$DIR" != "." ]; do DIR="$(dirname "$DIR")"; done
ROOT="$(git -C "$DIR" rev-parse --show-toplevel 2>/dev/null || echo "${CLAUDE_PROJECT_DIR:-}")"
[ -z "$ROOT" ] && exit 0
[ -d "$ROOT/specs" ] || exit 0

REL="${FILE_PATH#"$ROOT"/}"
case "$REL" in
  specs/*|docs/*|.claude/*|.github/*|*.md) exit 0 ;;
esac

BRANCH="$(git -C "$ROOT" rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")"
ID="$(printf '%s' "$BRANCH" | sed -nE 's#^(.*/)?([0-9]{3})-.*$#\2#p')"
[ -z "$ID" ] && exit 0
SPEC="$(ls -d "$ROOT"/specs/"$ID"-*/spec.md 2>/dev/null | head -1)"
[ -z "$SPEC" ] && exit 0

STATUS="$(head -15 "$SPEC" | sed -nE 's/^status:[[:space:]]*([a-z]+).*/\1/p' | head -1)"

if [ "$STATUS" = "draft" ]; then
  SPEC_REL="${SPEC#"$ROOT"/}"
  echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"$SPEC_REL が未承認（status: draft）のため、実装ファイルは編集できません。/spec で spec を仕上げて本人の承認をもらい、status を approved にしてから進めてください。specs/ と .md は編集できます。\"}}"
fi
exit 0
