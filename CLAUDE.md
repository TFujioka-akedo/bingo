# bingo — マンションの集まりで使うビンゴ大会アプリ

司会が数字を引く「抽選の画面」と、参加者がスマホで開く「ビンゴカード」、紙で配る「カードの印刷」の3つからなる、サーバーなしの Web アプリ。最初に使うのは 2026-12-13 の理事会。

- リポジトリ: https://github.com/TFujioka-akedo/bingo （公開）
- 公開URL: https://tfujioka-akedo.github.io/bingo/ （GitHub Pages。`main` に入ると自動でリリース）

## 進め方

spec駆動で進める（決まりは `.claude/rules/spec-driven.md`）。プロダクトの前提は `specs/_steering/product.md`。

```
/inbox                 チャット側の Claude が置いた指示（~/akedo/local/cli-inbox/bingo.md）を実行する
/spec <やりたいこと>   対話で spec を作る → 承認
/spec-build <番号>     設計 → テスト先行で実装 → 検証
/spec-check <番号>     spec と実装の突き合わせ → done
```

最後の報告は Stop フックが `~/akedo/local/cli-reports/bingo/latest.md` に保存し、チャット側の Claude が読む。報告には、コミットのハッシュ・通ったテストと落ちたテスト・止まった理由・本人に頼みたいことを省かず書く。

## 技術スタック（決定済み。変えるときは design.md の「決めたこと」に理由を書く）

| 項目 | 採用 | 理由 |
|---|---|---|
| ビルド | Vite + React + TypeScript（strict） | akedo の他のプロジェクトと同じ。静的ファイルだけで動く |
| テスト | Vitest + React Testing Library | 抽選・カード生成・ビンゴ判定は純粋な関数にして、ここで確かめる |
| ルーティング | ハッシュ（`#/`、`#/card`、`#/print`、`#/check`） | GitHub Pages で読み込み直しても 404 にならない |
| 保存 | `localStorage` | サーバーなし。読み込み直しても続きから |
| QRコード | `qrcode`（npm） | 画面の中で作る。外部のサービスを呼ばない |
| リリース | GitHub Actions → GitHub Pages | `vite.config.ts` の `base` は `/bingo/` |
| Node | 22 | |

- 実行時に外部と通信しない（フォント・画像・解析を外から読まない）。読み込んだあとは通信なしで動くこと
- 乱数は種（シード）から作る関数を1つ用意し、カードは「カード番号 → 25マス」が必ず同じになるようにする（司会の画面でカード番号から同じカードを再現するため）
- 文言は1つのファイルにまとめる。ひらがな多めで、否定的な言葉を使わない

## コマンド

変えるときは、ここと `.claude/skills/verify/SKILL.md` を同じにする。

```bash
npm ci                 # 依存を入れる（Node 22）
npm run dev            # http://localhost:5173/bingo/
npm run lint           # ESLint
npm run typecheck      # tsc -b --noEmit
npm test               # Vitest（jsdom）
npm run build          # tsc -b && vite build → dist/
npm run preview        # dist/ を http://localhost:4173/bingo/ で出す（当日の予備。--host でLANに出す）
python3 .claude/spec/spec-trace.py --spec 001 --strict   # 受け入れ条件とテストの対応
```

## git

- 作業は `feat/NNN-<slug>` ブランチ。`main` への直接の push はしない（最初の骨組みのコミットだけ、リポジトリ作成と同時に入れる）
- `main` へのマージは本人の「マージして」のあと
