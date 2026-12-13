import { describe, expect, it } from 'vitest'
import { amountInWords, azWords, ruWords } from '../src'

describe('azWords', () => {
  it.each([
    [0, 'sıfır'], [7, 'yeddi'], [10, 'on'], [15, 'on beş'], [40, 'qırx'], [100, 'yüz'], [101, 'yüz bir'],
    [250, 'iki yüz əlli'], [1000, 'min'], [1001, 'min bir'], [2000, 'iki min'], [11000, 'on bir min'],
    [100000, 'yüz min'], [1000000, 'bir milyon'], [1001000, 'bir milyon min'], [2500300, 'iki milyon beş yüz min üç yüz'],
    [1000000000, 'bir milyard'],
  ])('%i', (n, w) => expect(azWords(n)).toBe(w))
})

describe('ruWords', () => {
  it.each([
    [0, 'ноль'], [1, 'один'], [12, 'двенадцать'], [21, 'двадцать один'], [100, 'сто'], [215, 'двести пятнадцать'],
    [1000, 'одна тысяча'], [2000, 'две тысячи'], [5000, 'пять тысяч'], [11000, 'одиннадцать тысяч'],
    [21000, 'двадцать одна тысяча'], [22000, 'двадцать две тысячи'], [1000000, 'один миллион'],
    [3000000, 'три миллиона'], [2500300, 'два миллиона пятьсот тысяч триста'],
  ])('%i', (n, w) => expect(ruWords(n)).toBe(w))
})

describe('amountInWords', () => {
  it('az', () => {
    expect(amountInWords(107646, 'az')).toBe('Min yetmiş altı manat 46 qəpik')
    expect(amountInWords(5, 'az')).toBe('Sıfır manat 05 qəpik')
    expect(amountInWords(252100005, 'az')).toBe('İki milyon beş yüz iyirmi bir min manat 05 qəpik')
  })
  it('ru plural forms of manat and qəpik', () => {
    expect(amountInWords(107646, 'ru')).toBe('Одна тысяча семьдесят шесть манатов 46 гяпиков')
    expect(amountInWords(101, 'ru')).toBe('Один манат 01 гяпик')
    expect(amountInWords(222, 'ru')).toBe('Два маната 22 гяпика')
    expect(amountInWords(1111, 'ru')).toBe('Одиннадцать манатов 11 гяпиков')
  })
  it('rejects invalid', () => {
    expect(() => amountInWords(-1, 'az')).toThrow(RangeError)
    expect(() => amountInWords(1.5, 'az')).toThrow(RangeError)
  })
})
