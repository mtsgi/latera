import { describe, expect, it } from 'vitest'
import { problems, getRandomProblem } from '../../app/data/problems'
import type { Problem } from '../../app/data/problems'

describe('problems データ', () => {
  it('10問が定義されている', () => {
    expect(problems).toHaveLength(10)
  })

  it('各問題が必須フィールドをすべて持つ', () => {
    for (const problem of problems) {
      expect(problem.id).toBeTypeOf('number')
      expect(problem.title).toBeTypeOf('string')
      expect(problem.title.length).toBeGreaterThan(0)
      expect(problem.situation).toBeTypeOf('string')
      expect(problem.situation.length).toBeGreaterThan(0)
      expect(problem.truth).toBeTypeOf('string')
      expect(problem.truth.length).toBeGreaterThan(0)
    }
  })

  it('ID がユニークである', () => {
    const ids = problems.map(p => p.id)
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(problems.length)
  })

  it('状況文と真相が異なる', () => {
    for (const problem of problems) {
      expect(problem.situation).not.toBe(problem.truth)
    }
  })
})

describe('getRandomProblem()', () => {
  it('Problem 型のオブジェクトを返す', () => {
    const result = getRandomProblem()
    expect(result).toBeDefined()
    expect(result.id).toBeTypeOf('number')
    expect(result.title).toBeTypeOf('string')
    expect(result.situation).toBeTypeOf('string')
    expect(result.truth).toBeTypeOf('string')
  })

  it('problems リスト内の問題を返す', () => {
    const result = getRandomProblem()
    const found = problems.find((p: Problem) => p.id === result.id)
    expect(found).toBeDefined()
  })

  it('複数回呼び出してもすべて有効な問題を返す', () => {
    for (let i = 0; i < 20; i++) {
      const result = getRandomProblem()
      expect(result).toBeDefined()
      expect(result.id).toBeGreaterThanOrEqual(1)
    }
  })

  it('excludeId を指定した場合、同じ問題IDを返さない', () => {
    for (const current of problems) {
      for (let i = 0; i < 20; i++) {
        const next = getRandomProblem(current.id)
        expect(next.id).not.toBe(current.id)
      }
    }
  })

  it('問題が1問しかない場合は excludeId が一致してもその1問を返す', () => {
    const singleList: Problem[] = [problems[0]!]
    const result = getRandomProblem(problems[0]!.id, singleList)
    expect(result).toEqual(problems[0])
  })

  it('存在しない excludeId を指定した場合でも有効な問題を返す', () => {
    const result = getRandomProblem(9999)
    expect(problems.some(p => p.id === result.id)).toBe(true)
  })

  it('問題リストが空の場合はエラーを投げる', () => {
    expect(() => getRandomProblem(undefined, [])).toThrow('問題リストが空です')
  })
})
