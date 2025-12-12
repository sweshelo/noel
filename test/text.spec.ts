import { describe, expect, it } from 'vitest'
import { toFullWidth, toHalfWidth } from '../src/utils/text'

describe('toHalfWidth', () => {
  it('全角英数字を半角に変換', () => {
    const input = 'ＡＢＣａｂｃ０１２３４５６７８９'
    const expected = 'ABCabc0123456789'
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('全角スペースを半角に変換', () => {
    const input = 'こんにちは　世界'
    const expected = 'こんにちは 世界'
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('全角記号を半角に変換 (-を除く)', () => {
    const input = '．，？！＠＃＄％＾＆＊（）ー＋＝：；／～'
    const expected = '.,?!@#$%^&*()ー+=:;/~'
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('全角クォートを半角に変換', () => {
    const input = '”テスト’’データ'
    const expected = "\"テスト''データ"
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('混合文字列を変換', () => {
    const input = 'Ｈｅｌｌｏ　Ｗｏｒｌｄ！'
    const expected = 'Hello World!'
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('変換不要な文字列はそのまま', () => {
    const input = 'Hello World!'
    const expected = 'Hello World!'
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('ひらがなカタカナは変換されない', () => {
    const input = 'ひらがなカタカナ'
    const expected = 'ひらがなカタカナ'
    expect(toHalfWidth(input)).toBe(expected)
  })

  it('空文字列は空文字列を返す', () => {
    expect(toHalfWidth('')).toBe('')
  })
})

describe('toFullWidth', () => {
  it('半角英数字を全角に変換', () => {
    const input = 'ABCabc0123456789'
    const expected = 'ＡＢＣａｂｃ０１２３４５６７８９'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('半角スペースを全角に変換', () => {
    const input = 'こんにちは 世界'
    const expected = 'こんにちは　世界'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('半角記号を全角に変換', () => {
    const input = '.,?!@#$%^&*()-+=:;/~'
    const expected = '．，？！＠＃＄％＾＆＊（）ー＋＝：；／～'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('半角クォートを全角に変換', () => {
    const input = '"test"\'data\''
    const expected = '”ｔｅｓｔ”’ｄａｔａ’'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('混合文字列を変換', () => {
    const input = 'Hello World!'
    const expected = 'Ｈｅｌｌｏ　Ｗｏｒｌｄ！'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('変換不要な文字列はそのまま', () => {
    const input = 'Ｈｅｌｌｏ　Ｗｏｒｌｄ！'
    const expected = 'Ｈｅｌｌｏ　Ｗｏｒｌｄ！'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('ひらがなカタカナは変換されない', () => {
    const input = 'ひらがなカタカナ'
    const expected = 'ひらがなカタカナ'
    expect(toFullWidth(input)).toBe(expected)
  })

  it('空文字列は空文字列を返す', () => {
    expect(toFullWidth('')).toBe('')
  })
})

describe('toHalfWidth と toFullWidth の相互変換', () => {
  it('半角→全角→半角で元に戻る（英数字）', () => {
    const original = 'Hello World 123!'
    const fullWidth = toFullWidth(original)
    const backToHalf = toHalfWidth(fullWidth)
    expect(backToHalf).toBe(original)
  })

  it('全角→半角→全角で元に戻る（英数字）', () => {
    const original = 'Ｈｅｌｌｏ　Ｗｏｒｌｄ　１２３！'
    const halfWidth = toHalfWidth(original)
    const backToFull = toFullWidth(halfWidth)
    expect(backToFull).toBe(original)
  })
})
