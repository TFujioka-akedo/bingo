// All user-facing strings live here (R19: mostly hiragana, only kanji up to grade 2).
export const text = {
  appTitle: 'ビンゴ',
  yes: 'はい',
  no: 'いいえ',
  close: 'とじる',

  // Title (spec 002)
  titleDefault: 'ビンゴたいかい',
  editTitle: 'なまえを かえる',
  titleLabel: 'なまえ',
  decide: 'きめる',
  cancel: 'やめる',

  // Bingo celebration (spec 003)
  bingoButton: 'ビンゴ！',
  bingoCelebration: 'ビンゴー！',
  bingoSpeech: 'ビンゴー',
  winnerNo: (n: number) => `${n}にんめ！`,
  winners: (n: number) => `ビンゴ ${n}にん`,
  mistake: 'まちがえた',

  // Draw screen
  draw: 'ひく',
  allDrawn: 'ぜんぶ でました',
  undo: 'ひとつ もどす',
  undoConfirm: 'さいごに でた すうじを ひとつ もどしますか？',
  reset: 'さいしょから',
  resetConfirm: 'でた すうじを ぜんぶ けして、さいしょから はじめますか？',
  sound: 'おと',
  voice: 'こえで よむ',
  voiceOn: 'オン',
  voiceOff: 'オフ',
  share: 'カードを くばる',
  shareHint: 'スマホの カメラで よみとってね',
  drawnCount: 'でた かず',
  recent: 'さいきん でた すうじ',
  waiting: 'ボタンを おして はじめよう',
  board: 'すうじの いちらん',
  toCheck: 'カードを たしかめる',
  toPrint: 'かみの カードを いんさつ',
  toDraw: 'ちゅうせんに もどる',

  // Card screen
  cardNo: 'カード ばんごう',
  free: 'FREE',
  reach: 'リーチ！',
  bingo: 'ビンゴ！',
  lines: 'れつ',
  newCard: 'あたらしい カードに する',
  newCardConfirm: 'いまの カードを やめて、あたらしい カードに しますか？',
  cardHint: 'でた すうじを おして しるしを つけよう',

  // Check screen
  checkTitle: 'カードを たしかめる',
  checkLabel: 'カード ばんごう',
  checkButton: 'たしかめる',
  checkInvalid: 'カードばんごうを すうじで いれてください',
  checkBingo: 'ビンゴ です',
  checkNotYet: 'まだ ビンゴ では ありません',
  reachCount: 'リーチ',
  bingoCount: 'ビンゴ',

  // Print screen
  printTitle: 'かみの カードを いんさつ',
  printLabel: 'なんまい？',
  printButton: 'いんさつ する',
  printInvalid: '1から 200の あいだで いれてください',
} as const
