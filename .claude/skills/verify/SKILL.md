---
name: verify
description: 実装後の自己検証を統一手順で実行する。lint・型チェック・テスト・spec の対応確認を一括実行。「verify」「検証して」と言われたとき、実装完了報告の直前に使う。
---

# verify

存在するコマンドだけを順に実行し、結果をまとめて報告する。コマンドが決まったらこのファイルを書き換える。

1. lint（`package.json` / `Makefile` を見て決める）
2. 型チェック
3. テスト
4. `python3 .claude/spec/spec-trace.py --ci`

自動で直せるもの（lint --fix・format）はその場で直して再実行する。3回直しても通らなければ、原因の見立てと試したことを報告する。
