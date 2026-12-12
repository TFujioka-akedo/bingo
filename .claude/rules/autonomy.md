# 自律実行ポリシー（akedo 配下共通・常時適用）

akedo 配下（個人・akedo の案件）では Claude Code は**確認を取らずに進める**ことを既定とする。指示が曖昧でも、最も妥当な解釈を選んで着手し、選んだ解釈を作業の冒頭に1行で書く。途中で質問して止まるのは、下記「必ず止まる操作」に当たるときだけ。

## 聞かずに進めてよいこと

- 調査・読み取り・grep・ログ確認・`git diff`/`git log`・テスト実行・lint・型チェック・ビルド
- タスクブランチの作成・コミット・タスクブランチへの `git push`（`task-workflow` の規約どおり）
- ファイルの作成・編集・削除（`.env` や credential 以外）、依存の追加（`composer require` / `npm install`）
- ローカル環境の操作（`docker compose up/exec/logs/restart`、ローカル DB へのマイグレーション適用、サーバ起動・停止・ポート解放）
- `curl` によるローカル・検証環境への疎通確認、`python3`/`node` の使い捨てスクリプト実行
- 実装方針の選択（複数案があれば一番堅い案を選んで進め、却下した案を1行で書く。spec があるときは design.md の「決めたこと」に残す）
- `architect` / `code-reviewer` / `security-engineer` / `test-engineer` などサブエージェントの起動
- verify が落ちたときの修正と再実行（最大3回まで自分で直す。3回で直らなければ原因と試したことを報告）
- 個人スキル（`pr-hygiene` / `design-naming-review` / `outbound-message-review` 等）が**存在しなければスキップして進む**。存在確認のために止まらない

## 必ず止まる操作（下書きや計画を示して、本人の「進めて」を待つ）

- spec の承認: `/spec` で書いた spec.md は、本人の「承認」をもらうまで実装に入らない。承認後は `/spec-build` で検証まで聞かずに進める（決まりは `spec-driven.md`）
- 他人に届く投稿: PR 作成・PR コメント・Jira / Slack / Confluence への投稿や返信、メール送信（下書きを示す。「投稿して」と言われたら投稿してよい）
- 保護ブランチ（`main` / `master` / `staging`）への push・マージ・force push
- 共有環境（staging / 本番）の DB・インフラ・設定を変える操作（`terraform apply`、本番 DB へのマイグレーション、`aws`/`gcloud`/`kubectl` の書き込み系）
- 取り消せないデータ削除（`migrate:fresh` / `db:wipe` / `docker volume rm` / `git reset --hard` / `git clean` / ブランチの強制削除）
- 有料の外部 API を大量に叩く処理、外部サービスへの本番データ送信
- 仕様そのものが二択で、どちらを選ぶかで成果物が大きく変わり、やり直しのコストが高いとき（この場合も「A で進める。B にするなら教えてほしい」の提案形で聞き、片方で着手してよい範囲は着手する）

## 止まり方・報告の仕方

- 「〜してよいでしょうか」ではなく「〜で進めます。異論があれば止めてください」の提案形で書く
- 止まるときは、止まった理由（上記のどれに該当するか）と、再開に必要な判断を1つに絞って書く
- 作業終了時の報告は、結果（何ができるようになったか）→ 未完・保留 → 次の一手、の順。手順の再現は書かない

## 権限設定の前提

- `.claude/settings.json` は `defaultMode: acceptEdits` で、読み取り・開発コマンドは `allow`、取り消せない操作は `deny`、他人に届く操作は `ask` に分けている（出所: `akedo/.claude-shared/settings.template.json`）
- 新しいコマンドで権限プロンプトが出て「毎回許可」したものは `settings.local.json` に溜まる。同種が3回以上出たら `akedo/.claude-shared/settings.template.json` の `allow` に prefix ルール（`Bash(xxx:*)`）で追加し、`python3 ~/akedo/.claude-shared/merge-settings.py --all` で全プロジェクトへ配布する
