import { describe, expect, it } from 'vitest'
import { parsePartialGuesserJson } from '../../app/composables/useDetectiveGame'

describe('parsePartialGuesserJson', () => {
  it('should parse fully valid JSON', () => {
    const raw = '{"thought_process": "殺人の可能性は低そうだ。", "question": "男性は一人でしたか？", "is_final_guess": false}'
    const result = parsePartialGuesserJson(raw)
    expect(result).toEqual({
      thoughtProcess: '殺人の可能性は低そうだ。',
      question: '男性は一人でしたか？',
      isFinalGuess: false
    })
  })

  it('should handle partial thought_process streaming', () => {
    const raw = '{"thought_process": "殺人の可能'
    const result = parsePartialGuesserJson(raw)
    expect(result.thoughtProcess).toBe('殺人の可能')
    expect(result.question).toBe('')
    expect(result.isFinalGuess).toBe(false)
  })

  it('should handle completed thought_process and partial question streaming', () => {
    const raw = '{"thought_process": "殺人の可能性は低そうだ。", "question": "男性は一'
    const result = parsePartialGuesserJson(raw)
    expect(result.thoughtProcess).toBe('殺人の可能性は低そうだ。')
    expect(result.question).toBe('男性は一')
    expect(result.isFinalGuess).toBe(false)
  })

  it('should handle is_final_guess being true', () => {
    const raw = '{"thought_process": "すべての謎が解けました。", "question": "真相は〜〜ですか？", "is_final_guess": true}'
    const result = parsePartialGuesserJson(raw)
    expect(result.thoughtProcess).toBe('すべての謎が解けました。')
    expect(result.question).toBe('真相は〜〜ですか？')
    expect(result.isFinalGuess).toBe(true)
  })

  it('should unescape escaped characters', () => {
    const raw = '{"thought_process": "男は\\"スープ\\"を飲んだ。", "question": "それは何故？\\n理由を教えて。"}'
    const result = parsePartialGuesserJson(raw)
    expect(result.thoughtProcess).toBe('男は"スープ"を飲んだ。')
    expect(result.question).toBe('それは何故？\n理由を教えて。')
  })
})
