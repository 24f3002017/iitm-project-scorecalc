import { describe, expect, it } from 'vitest'
import baseline from './__fixtures__/mlp-baseline.json'
import { projectResult } from './calculations'
import { mlpDefaults as defaults, mlpExample as example } from './inputs'
import type { MlpInputs } from './types'

const cases: Record<string, MlpInputs> = {
  defaults,
  example,
  example_actual_viva: { ...example, vivaSource: 'actual', levelTwo: 'met' },
  example_pending_bonus: { ...example, bonusEligibility: 'pending' },
  example_batch2: { ...example, batch: 'batch2' },
  example_january: { ...example, theory: 'january' },
  example_penalty2: { ...example, penalty: '2' },
  example_cutoff_equal: { ...example, best: '0.650' },
  example_top_score: {
    ...example, best: '0.725', submissions: '150', maximumSubmissions: '150', notebook: '10', milestones: 5, viva: '50',
  },
  example_low_viva: { ...example, viva: '24.99', vivaSource: 'actual', levelTwo: 'met' },
  example_d_grade: { ...example, notebook: '4', viva: '20', vivaSource: 'actual', levelTwo: 'met' },
  example_zero: {
    ...defaults, best: '0.650', cutoff: '0.650', topScore: '0.725', submissions: '5', maximumSubmissions: '150',
    notebook: '0', milestones: 0, viva: '0', theory: 'january',
  },
}

function close(actual: number | null | undefined, expected: number | null | undefined) {
  if (expected === null || expected === undefined) {
    expect(actual ?? null).toBeNull()
    return
  }
  expect(actual).not.toBeNull()
  expect(actual as number).toBeCloseTo(expected, 10)
}

describe('pre-migration MLP regression baseline', () => {
  it('covers every captured baseline case', () => {
    expect(Object.keys(cases).sort()).toEqual(Object.keys(baseline).sort())
  })

  it.each(Object.keys(cases))('preserves component marks, totals, maximum, and eligibility for %s', (name) => {
    const expected = baseline[name as keyof typeof baseline]
    const result = projectResult(cases[name])
    expect(result.submission).toMatchObject(expected.submission)
    close(result.leaderboard?.marks, expected.leaderboard?.marks)
    close(result.leaderboard?.percentage, expected.leaderboard?.percentage)
    expect(result.leaderboard?.crossed ?? null).toBe(expected.leaderboard?.crossed ?? null)
    expect(result.notebook).toBe(expected.notebook)
    expect(result.viva).toBe(expected.viva)
    expect(result.milestones).toBe(expected.milestones)
    expect(result.bonus).toEqual(expected.bonus)
    expect(result.penalty).toBe(expected.penalty)
    close(result.base, expected.base)
    close(result.total, expected.total)
    expect(result.maximum).toBe(expected.maximum)
    if (expected.grade === null) {
      expect(result.grade?.current.letter ?? null).toBe(expected.total === null ? null : 'U')
    } else {
      expect(result.grade?.current.letter).toBe(expected.grade)
    }
    expect(result.eligibility.met).toBe(expected.eligibility.met)
    expect(result.eligibility.overall).toBe(expected.eligibility.overall)
    expect(result.eligibility.requirements.map(({ key, status }) => [key, status])).toEqual(expected.eligibility.requirements)
  })
})
