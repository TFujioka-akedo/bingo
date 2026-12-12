# ビンゴ

マンションの集まりで使うビンゴ大会のアプリです。司会が数字を引く「抽選の画面」、参加者がスマホで開く「ビンゴカード」、紙で配る「カードの印刷」があります。サーバーはなく、データは各端末のブラウザにだけ残ります。

公開URL: https://tfujioka-akedo.github.io/bingo/

| 画面 | URL | 使う人 |
|---|---|---|
| 抽選 | https://tfujioka-akedo.github.io/bingo/#/ | 司会（ノートPCかタブレット） |
| カード | https://tfujioka-akedo.github.io/bingo/#/card | 参加者のスマホ |
| たしかめる | https://tfujioka-akedo.github.io/bingo/#/check | 司会（「ビンゴ！」の人のカード番号を入れる） |
| 印刷 | https://tfujioka-akedo.github.io/bingo/#/print | 前日までに司会が紙のカードを刷る |

## 当日の使い方

1. 司会の端末で公開URLを開き、全画面にする（Mac の Chrome なら `⌃⌘F`）
2. 「カードを くばる」を押すとQRコードが大きく出る。参加者はスマホのカメラで読むと、自分のカードが開く。配り終えたら「とじる」
3. 「ひく」で数字を引く。2秒の演出のあいだにもう一度押すと、すぐに数字が出る。「こえで よむ」をオンにすると数字を読み上げる
4. 引きまちがえたら「ひとつ もどす」。最初からやり直すときは「さいしょから」。どちらも「はい」を押すまで変わらない
5. 「ビンゴ！」の人が出たら、カード番号を聞いて「カードを たしかめる」に入れる。抽選で出た数字だけで数えて「ビンゴ です」と出れば本物

ページを読み込み直しても、出た数字とスマホのカードはそのまま残ります。

## 紙のカードの印刷

1. 「かみの カードを いんさつ」（`#/print`）を開く
2. 枚数（1〜200。はじめは30）を入れて「いんさつ する」を押す
3. 印刷の画面で、用紙を A4・たて、倍率を100%にして印刷する。1枚に4つのカードが並ぶ

紙のカードの番号は1からの通し番号です。同じ番号なら何度刷っても同じカードになるので、「カードを たしかめる」に番号を入れれば確かめられます。

## 通信が切れたとき

いちど開いた画面は、通信が切れても「ひく」「カードを くばる」などがそのまま使えます。ただし、通信がない状態でページを読み込み直すと開けません。会場の Wi-Fi があやしいときは、司会のノートPCでアプリを動かしておきます。

前日までに（通信のあるところで）準備する:

```bash
git clone https://github.com/TFujioka-akedo/bingo.git
cd bingo
npm ci
npm run build
```

当日、通信が切れたら:

```bash
npm run preview -- --host
```

表示された `Local:` の URL（`http://localhost:4173/bingo/`）を司会のブラウザで開けば、読み込み直しても動きます。参加者のスマホがノートPCと同じネットワーク（ノートPCのテザリングなど）につながっていれば、`Network:` の URL で開いた画面の「カードを くばる」のQRコードから、スマホでもカードを開けます。

## 開発

Node 22 を使います。

```bash
npm ci
npm run dev        # http://localhost:5173/bingo/
npm run lint
npm run typecheck
npm test
npm run build
python3 .claude/spec/spec-trace.py --spec 001   # 受け入れ条件とテストの対応
```

仕様は [specs/001-bingo-party/spec.md](specs/001-bingo-party/spec.md) にあります。`main` に入ると GitHub Actions が GitHub Pages にリリースします。
