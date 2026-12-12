---
name: verify
description: 実装後の自己検証を統一手順で実行する。lint・型チェック・テスト・spec の対応確認を一括実行。「verify」「検証して」と言われたとき、実装完了報告の直前に使う。
---

# verify

上から順に実行し、結果をまとめて報告する。コマンドを変えたら `CLAUDE.md` の「コマンド」も同じにする。

1. `npm run lint`（直せるものは `npx eslint . --fix`）
2. `npm run typecheck`
3. `npm test`
4. `python3 .claude/spec/spec-trace.py --ci`（いまのブランチの spec は `--spec NNN --strict` も）
5. `npm run build`

自動で直せるもの（lint --fix・format）はその場で直して再実行する。3回直しても通らなければ、原因の見立てと試したことを報告する。
