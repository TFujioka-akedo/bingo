---
name: inbox
description: チャット側の Claude が置いた指示（~/akedo/local/cli-inbox/<プロジェクト名>.md）を読んで実行する。「/inbox」「指示を読んで」「inbox を見て」で使う。
---

# inbox — 置いてある指示を実行する

1. いまのプロジェクトのディレクトリ名を `<name>` として、`../local/cli-inbox/<name>.md` を読む（akedo 直下の `local/cli-inbox/`）。無ければ「指示が置かれていない」と伝えて終わる
2. 書かれている指示を、本人がこの場で打ったものとして実行する。`.claude/rules/autonomy.md` の「必ず止まる操作」はそのまま守る
3. 着手したら、指示ファイルの先頭の `status: new` を `status: started <日時>` に書き換える（同じ指示を二度実行しないため）。先頭が `status: started` か `status: done` なら、実行せずにその旨を伝える
4. 終わったら `status: done <日時>` にする

報告は日本語で、結果 → 未完・保留 → 次の一手の順。最後の報告は Stop フックが `../local/cli-reports/<name>/latest.md` に保存し、チャット側がそれを読む。だから報告には、チャット側が次の判断をするのに要ること（コミットのハッシュ、通ったテスト・落ちたテスト、止まった理由、本人に頼みたいこと）を省かず書く。
