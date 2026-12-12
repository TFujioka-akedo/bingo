# 001 ビンゴ大会（抽選の画面・スマホのカード・紙のカード） — 設計

spec: [spec.md](./spec.md)

## 方針

サーバーを持たない1ページのアプリ。`location.hash` で4つの画面を切り替える（`#/` 抽選、`#/card` カード、`#/print` 印刷、`#/check` たしかめる）。

- 抽選・カード生成・リーチとビンゴの数え方は、React に依存しない純粋な関数（`src/lib/`）にして、単体テストで確かめる
- 画面（`src/screens/`）は純粋な関数を呼び、状態は `localStorage` に保存する（抽選は `bingo.draw`、スマホのカードは `bingo.card`）
- カードは「カード番号 → 種つき乱数 → 25マス」で作る。スマホのカード（10000〜99999）も紙のカード（1〜200）も同じ関数なので、`#/check` で番号を入れれば同じカードを再現できる
- 画面の文言は `src/text.ts` に集め、漢字の制限（R19）はこのファイルをテストで調べる
- 外部との通信は無い。QRコードは `qrcode` の `create()` でマス目だけを作り、SVG を自前で描く

## 変えるところ

| 場所 | 何をするか | 対応する R |
|---|---|---|
| `src/lib/rng.ts` | 種つき乱数（mulberry32） | R10 |
| `src/lib/card.ts` | カード番号から25マスを作る。スマホのカード番号を決める | R10, R16, R17 |
| `src/lib/lines.ts` | 開いたマスからリーチとビンゴの列の数を数える | R13, R16 |
| `src/lib/draw.ts` | まだ出ていない数字から1つ選ぶ。列の文字 | R1, R3 |
| `src/lib/speech.ts` | 「ビーの なな」の文を作る。`speechSynthesis` で読む | R8 |
| `src/lib/storage.ts` | `localStorage` の読み書き（壊れた値は捨てて初期値） | R7, R11 |
| `src/text.ts` | 画面の文言 | R19 |
| `src/screens/DrawScreen.tsx` | 抽選の画面（ひく・演出・一覧・もどす・さいしょから・こえ・くばる） | R1〜R9 |
| `src/components/QrCode.tsx` | QRコードの SVG | R9 |
| `src/components/Confirm.tsx` | 「はい」「いいえ」の確認 | R5, R6, R14 |
| `src/components/CardGrid.tsx` | 5×5のマス（カード・たしかめる・印刷で共用） | R10, R12, R16, R17 |
| `src/screens/CardScreen.tsx` | スマホのカード | R10〜R15 |
| `src/screens/CheckScreen.tsx` | カードをたしかめる | R16 |
| `src/screens/PrintScreen.tsx` | 紙のカード | R17 |
| `src/App.tsx` / `src/index.css` | ハッシュで画面を切り替える。大きさ（R15・R19）と印刷のレイアウト | R15, R17, R19 |

## データ

- `bingo.draw`（localStorage）: `{ drawn: number[] }` 出た順の数字
- `bingo.card`（localStorage）: `{ cardNo: number, marked: number[] }` 開いたマスの位置（0〜24、行ごと。12 は FREE で常に開いている）
- カード: `number[]` 長さ25、行ごと（位置 = 行×5＋列）。FREE は `0`

## 決めたこと

| 決めたこと | 選んだ案 | 却下した案と理由 |
|---|---|---|
| 乱数 | mulberry32（数行で書ける・種が同じなら同じ並び） | `seedrandom` などの依存：数行で済むので足さない |
| 演出中の数字 | 押した時点で数字を決め、2秒後に「出た」に加える | 2秒後に決める：もう一度押したときの扱いが複雑になる |
| 確認 | 自前の「はい」「いいえ」の画面 | `window.confirm`：ボタンの文言と大きさを変えられない |
| QRコード | `qrcode` の `create()` でマス目を作って SVG を描く | `toDataURL`：非同期になり、テストで中身を確かめにくい |
| こえで よむ の入・切 | 保存しない（開くたびに切） | 保存する：R8 の「はじめは切」とテストの前提が単純になる方を選ぶ |
| 印刷 | 枚数ぶんのカードを画面に描いてから `window.print()`。`@media print` で操作の部品を隠し、4枚ごとに改ページ | PDF を作る：依存が増える |
| R1 の「4割以上の大きさ」の測り方 | 文字の大きさ（font-size）で測る。列の文字と数字を同じ大きさにし、横幅で縮む上限も付ける（1280×800 で約45%） | 字の形の高さで測る：横に3文字並べると幅が足りず、はみ出す |
| `#/check` で受け付ける番号 | 1〜99999。全角の数字も半角にして受け付ける | 半角だけ：スマホの入力で全角になりやすい |
| `#/check` の「出た数字」 | 同じ端末の `bingo.draw` を読む（司会の端末で使う前提） | URL で渡す：手で入れる手間が増える |

## リスクと確かめ方

- 当日止まらない（product.md の1番）: 読み込み直しの復元を AC7.1・AC11.1 のテストで守る。`localStorage` の値が壊れていても初期値で開く
- 通信しない（R18）: AC18.1 で全画面の操作中に `fetch` と `XMLHttpRequest` が呼ばれないことを数える
- 個人の情報: 集めない。入力はカード番号と枚数だけ

## 取り消し方

GitHub Pages は `main` の最新を出すだけなので、問題があれば `main` で revert して push すれば前の状態に戻る。データの移行は無い。
