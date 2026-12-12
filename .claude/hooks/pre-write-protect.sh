#!/usr/bin/env bash
# 機密ファイル・保護対象への書き込みをブロック（PreToolUse: Edit / Write）
# ブロックする場合は exit 0 + JSON の permissionDecision: deny を返す

INPUT=$(cat -)

if command -v jq >/dev/null 2>&1; then
  FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty' 2>/dev/null || echo "")
else
  FILE_PATH=$(echo "$INPUT" | python3 -c "
import sys, json
try:
  d = json.load(sys.stdin)
  print(d.get('tool_input', {}).get('file_path', ''))
except Exception:
  print('')
" 2>/dev/null || echo "")
fi

[ -z "$FILE_PATH" ] && exit 0

deny() {
  local reason="$1"
  echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"$reason\"}}"
  exit 0
}

# 機密ファイルはブロック
case "$FILE_PATH" in
  *.env|*.env.*|*/.env|*/.env.*)
    deny ".env 系のファイルは AI からは書き込めません。値は本人が手で編集してください。"
    ;;
  */secrets/*|*/credentials.json|*_rsa|*.pem|*GoogleService-Info.plist|*google-services.json)
    deny "機密ファイルへの書き込みは禁止されています: $FILE_PATH"
    ;;
esac

# main / master ブランチでの実装ファイル直接編集を警告（ブロックはしない）
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")
if [[ "$CURRENT_BRANCH" == "main" || "$CURRENT_BRANCH" == "master" ]]; then
  case "$FILE_PATH" in
    *.ts|*.tsx|*.js|*.jsx|*.rb|*.py|*.go)
      echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"ask\",\"permissionDecisionReason\":\"main ブランチで実装ファイルを直接編集しようとしています。feat/ ブランチへの切り替えを推奨します。続行しますか？\"}}"
      exit 0
      ;;
  esac
fi

exit 0
