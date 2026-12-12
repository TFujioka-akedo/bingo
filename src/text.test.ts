import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { text } from './text'

// Kanji taught in grade 1 (80) and grade 2 (160) of Japanese elementary school.
const GRADE1 =
  '一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六'
const GRADE2 =
  '引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話'
const ALLOWED = new Set([...GRADE1, ...GRADE2])
const KANJI = /\p{Script=Han}/gu

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return [String(value)]
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings)
  return []
}

describe('text', () => {
  it('has the expected grade lists', () => {
    expect(GRADE1.length).toBe(80)
    expect(GRADE2.length).toBe(160)
  })

  it('flags kanji outside the list', () => {
    const used = 'カード番号'.match(KANJI) ?? []
    expect(used.filter((k) => !ALLOWED.has(k))).toEqual(['号'])
  })

  it('[001/AC19.1] uses only kanji taught by grade 2', () => {
    // Check both the exported values and the raw source of the text file.
    const source = readFileSync(resolve(process.cwd(), 'src/text.ts'), 'utf8')
    const all = [...collectStrings(text), source].join('\n')
    const used = new Set(all.match(KANJI) ?? [])
    const notAllowed = [...used].filter((k) => !ALLOWED.has(k))
    expect(notAllowed).toEqual([])
  })
})
