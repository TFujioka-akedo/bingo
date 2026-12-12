#!/usr/bin/env bash
# 新しい spec のディレクトリを連番で作る。
#   bash .claude/spec/spec-new.sh <slug> [M|L] [タイトル]
#   例: bash .claude/spec/spec-new.sh badge-system L "バッジ10種"
set -euo pipefail
SLUG="${1:-}"; SIZE="${2:-M}"; TITLE="${3:-$SLUG}"
if [[ -z "$SLUG" || ! "$SLUG" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "使い方: spec-new.sh <slug（小文字英数字とハイフン）> [M|L] [タイトル]" >&2; exit 2
fi
[[ "$SIZE" == "M" || "$SIZE" == "L" ]] || { echo "大きさは M か L" >&2; exit 2; }
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || echo "${CLAUDE_PROJECT_DIR:-$PWD}")"
TPL="$ROOT/.claude/spec/templates"
[[ -d "$TPL" ]] || { echo "テンプレートが無い: $TPL（python3 ~/akedo/.claude-shared/merge-settings.py <project> で配る）" >&2; exit 2; }
mkdir -p "$ROOT/specs"
LAST="$(ls "$ROOT/specs" 2>/dev/null | grep -E '^[0-9]{3}-' | cut -c1-3 | sort -n | tail -1 || true)"
ID="$(printf '%03d' $((10#${LAST:-0} + 1)))"
DIR="$ROOT/specs/$ID-$SLUG"
mkdir "$DIR"
fill() { TITLE="$TITLE" ID="$ID" SIZE="$SIZE" DATE="$(date +%F)" python3 - "$1" "$2" <<'PY'
import os, sys
s = open(sys.argv[1], encoding="utf-8").read()
for k in ("ID", "TITLE", "SIZE", "DATE"):
    s = s.replace("{{" + k + "}}", os.environ[k])
open(sys.argv[2], "w", encoding="utf-8").write(s)
PY
}
fill "$TPL/spec.md" "$DIR/spec.md"
if [[ "$SIZE" == "L" ]]; then
  fill "$TPL/design.md" "$DIR/design.md"
  fill "$TPL/tasks.md" "$DIR/tasks.md"
  # L は方針・タスク・手動確認を別ファイルに持つので、spec.md の下半分を落とす
  python3 - "$DIR/spec.md" <<'PY'
import re, sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
s = re.sub(r"<!-- ===== ここから下は.*?(?=^## 変更履歴)", "", s, flags=re.S | re.M)
open(p, "w", encoding="utf-8").write(s)
PY
fi
echo "specs/$ID-$SLUG"
