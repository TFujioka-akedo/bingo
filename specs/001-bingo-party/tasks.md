# 001 ビンゴ大会（抽選の画面・スマホのカード・紙のカード） — タスク

spec: [spec.md](./spec.md) / 設計: [design.md](./design.md)

上から順に進める。1タスク = 1コミット。各タスクはテストを先に書く。`[P]` は前のタスクと並行できるもの。

- [x] T1 骨組み: Vite・React・TypeScript・ESLint・Vitest、ハッシュの切り替え、文言のファイル（AC19.1）
  - テスト: `src/text.test.ts` で文言の漢字が小学校2年生までの一覧に入っていること
  - 実装: `package.json`・設定ファイル・`src/App.tsx`・`src/text.ts`
- [x] T2 純粋な関数: 種つき乱数・カード生成・リーチとビンゴ・抽選（AC10.1, AC10.2, AC10.3, AC1.3）
  - テスト: `src/lib/*.test.ts`
  - 実装: `src/lib/rng.ts`・`card.ts`・`lines.ts`・`draw.ts`
- [x] T3 抽選の画面: ひく・演出・一覧・直前の5つ・ぜんぶ でました・読み込み直し（AC1.1, AC1.2, AC2.1, AC2.2, AC3.1, AC3.2, AC4.1, AC7.1, AC1.4（手動））
  - テスト: `src/screens/DrawScreen.test.tsx`
  - 実装: `src/screens/DrawScreen.tsx`・`src/lib/storage.ts`
- [ ] T4 ひとつ もどす・さいしょから（AC5.1, AC5.2, AC5.3, AC6.1, AC6.2）
  - テスト: `src/screens/DrawScreen.test.tsx`
  - 実装: `src/components/Confirm.tsx`・`DrawScreen.tsx`
- [ ] T5 カードを くばる（AC9.1, AC9.2, AC9.3（手動））
  - テスト: QRコードのマス目が `#/card` のURLから作ったものと同じ
  - 実装: `src/components/QrCode.tsx`・`DrawScreen.tsx`
- [ ] T6 スマホのカード（AC10.4, AC11.1, AC12.1, AC12.2, AC12.3, AC13.1〜AC13.5, AC14.1, AC14.2, AC15.1（手動））
  - テスト: `src/screens/CardScreen.test.tsx`
  - 実装: `src/screens/CardScreen.tsx`・`src/components/CardGrid.tsx`
- [ ] T7 カードをたしかめる（AC16.1〜AC16.4）
  - テスト: `src/screens/CheckScreen.test.tsx`
  - 実装: `src/screens/CheckScreen.tsx`
- [ ] T8 紙のカード（AC17.1, AC17.2, AC17.3（手動））
  - テスト: `src/screens/PrintScreen.test.tsx`
  - 実装: `src/screens/PrintScreen.tsx`・印刷の CSS
- [ ] T9 こえで よむ（AC8.1, AC8.2, AC8.3（手動））
  - テスト: `src/screens/DrawScreen.test.tsx`・`src/lib/speech.test.ts`
  - 実装: `src/lib/speech.ts`・`DrawScreen.tsx`
- [ ] T10 通信しない（AC18.1, AC18.2（手動）, AC19.2（手動））
  - テスト: `src/App.test.tsx` で全画面を操作して `fetch`・`XMLHttpRequest` の呼び出しが0回
  - 実装: なし（確かめるだけ）
- [ ] T11 CI・リリース・README・コマンドの記載
  - テスト: なし（CI で lint・型チェック・テスト・spec-trace・ビルドを走らせる）
  - 実装: `.github/workflows/ci.yml`・`deploy.yml`・`README.md`・`CLAUDE.md`・`.claude/skills/verify/SKILL.md`
- [ ] T12 `/spec-check` を通す

## 手動確認の記録

<!-- （手動）の受け入れ条件を確かめたら、日付・端末・結果を1行ずつ -->

| ID | 確かめた日 | 環境 | 結果 |
|---|---|---|---|

## 再開メモ

<!-- セッションをまたぐときだけ。次にやること・詰まっていること・試したこと。終わったら消す -->
