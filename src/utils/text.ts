/**
 * 全角英数字・記号を半角に変換
 */
interface Symbol {
  halfChar: string
  fullChar: string
  preverveFullWidth?: boolean
}

const symbols: Symbol[] = [
  { halfChar: ' ', fullChar: '　' },
  { halfChar: ',', fullChar: '，' },
  { halfChar: '.', fullChar: '．' },
  { halfChar: '"', fullChar: '”' },
  { halfChar: "'", fullChar: '’' },
  { halfChar: '?', fullChar: '？' },
  { halfChar: '!', fullChar: '！' },
  { halfChar: '@', fullChar: '＠' },
  { halfChar: '#', fullChar: '＃' },
  { halfChar: '$', fullChar: '＄' },
  { halfChar: '%', fullChar: '％' },
  { halfChar: '^', fullChar: '＾' },
  { halfChar: '&', fullChar: '＆' },
  { halfChar: '*', fullChar: '＊' },
  { halfChar: '(', fullChar: '（' },
  { halfChar: ')', fullChar: '）' },
  { halfChar: '-', fullChar: 'ー', preverveFullWidth: true },
  { halfChar: '+', fullChar: '＋' },
  { halfChar: '=', fullChar: '＝' },
  { halfChar: ':', fullChar: '：' },
  { halfChar: ';', fullChar: '；' },
  { halfChar: '/', fullChar: '／' },
  { halfChar: '~', fullChar: '～' },
]

export const toHalfWidth = (str: string): string => {
  let result = str.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (s) => {
    return String.fromCharCode(s.charCodeAt(0) - 0xfee0)
  })

  // symbols配列を使って全角記号を半角に変換
  for (const symbol of symbols) {
    if (!symbol.preverveFullWidth) {
      result = result.replace(new RegExp(symbol.fullChar, 'g'), symbol.halfChar)
    }
  }

  return result
}

/**
 * 半角英数字・記号を全角に変換
 */
export const toFullWidth = (str: string): string => {
  let result = str.replace(/[A-Za-z0-9]/g, (s) => {
    return String.fromCharCode(s.charCodeAt(0) + 0xfee0)
  })

  // symbols配列を使って半角記号を全角に変換
  for (const symbol of symbols) {
    result = result.replace(
      new RegExp(symbol.halfChar.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
      symbol.fullChar,
    )
  }

  return result
}
