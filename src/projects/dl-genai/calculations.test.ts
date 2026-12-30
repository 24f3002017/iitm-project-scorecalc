import { describe, expect, it } from 'vitest'
import { gradeFor } from '../../config/grading'
import { reverseLeaderboard } from '../../lib/leaderboard'
import { projectResult, vivaPolicyFor } from './calculations'
import { scoreText } from './format'
import { dlDefaults, dlExample, restoreDlInputs } from './inputs'
import { projectReportInput, vivaMarksInput } from './validation'

function marksInput(overrides: Partial<Parameters<typeof projectResult>[0]> = {}) {
  return {
    ...dlDefaults,
    best: '30', cutoff: '0', topScore: '30', notebookMarks: '5', projectReportMarks: '10', reportSubmitted: 'yes' as const,
    vivaMarks: '40', milestoneMarks: '10', registration: 'met' as const, cutoffConfirmed: 'met' as const,
    milestonesEligibility: 'met' as const, levelOne: 'met' as const, ...overrides,
  }
}

function resultWithBase(base: number, options: { bonus?: boolean; viva?: number; overrides?: Partial<Parameters<typeof projectResult>[0]> } = {}) {
  // Spread a chosen base across components with a simple valid split, using report fields.
  const viva = options.viva ?? Math.min(40, Math.max(0, base >= 40 ? 40 : base))
  const remaining = base - viva
  const kaggle = Math.min(30, Math.max(0, remaining))
  const notebook = Math.min(5, Math.max(0, remaining - kaggle))
  const report = Math.min(15, Math.max(0, remaining - kaggle - notebook))
  const reportSubmitted = report > 10 ? 'yes' : 'no'
  const projectReport = reportSubmitted === 'yes' ? report - 5 : report
  const milestones = Math.min(10, Math.max(0, remaining - kaggle - notebook - report))
  return projectResult(marksInput({
    best: String(kaggle), notebookMarks: String(notebook),
    projectReportMarks: String(projectReport), reportSubmitted,
    vivaMarks: String(viva), milestoneMarks: String(milestones),
    deploymentBonus: options.bonus ?? false, ...options.overrides,
  }))
}

describe('DL & GenAI formula', () => {
  it('adds components into a base score and final score', () => {
    const result = projectResult(dlExample)
    expect(result.base).toBeCloseTo(88, 12)
    expect(result.finalScore).toBeCloseTo(93, 12)
    expect(result.maximum).toBe(100)
    expect(result.grade?.current?.letter).toBe('S')
    expect(result.eligibility.overall).toBe('met')
  })

  it('keeps the confirmed report inputs and totals in the example', () => {
    const result = projectResult(dlExample)
    expect(result.projectReport).toBe(9.5)
    expect(result.reportSubmission).toBe(5)
    expect(result.reportTotal).toBe(14.5)
  })

  it.each([
    ['0.80', '0.65', '0.95', 15],
    ['0.84', '0.72', '0.9', 20],
    ['0.95', '0.65', '0.95', 30],
  ])('uses scores %s, %s and %s in Kaggle marks and the final score', (best, cutoff, topScore, expected) => {
    const result = projectResult({ ...dlExample, best, cutoff, topScore })
    expect(result.kaggle).toBeCloseTo(expected, 12)
    expect(result.finalScore).toBeCloseTo(expected + 66, 12)
    expect(reverseLeaderboard(expected, Number(cutoff), Number(topScore), null)?.required).toBeCloseTo(Number(best), 12)
  })

  it.each([
    ['0.70', '0.65', '0.65', 'topScore'],
    ['0.55', '0.65', '0.60', 'topScore'],
    ['0.96', '0.65', '0.95', 'best'],
  ] as const)('rejects scores %s, %s and %s', (best, cutoff, topScore, field) => {
    const result = projectResult({ ...dlExample, best, cutoff, topScore })
    expect(result.fields[field].kind).toBe('invalid')
    expect(result.kaggle).toBeNull()
    expect(result.finalScore).toBeNull()
  })

  it('awards zero below and at the cutoff, but only equality reaches it', () => {
    const below = projectResult({ ...dlExample, best: '0.64' })
    const equal = projectResult({ ...dlExample, best: '0.65' })
    expect(below).toMatchObject({ kaggle: 0, cutoffReached: false, eligibility: { overall: 'unmet' } })
    expect(equal).toMatchObject({ kaggle: 0, cutoffReached: true, eligibility: { overall: 'met' } })
  })

  it.each([
    ['base 98 + bonus 5 is capped at 100', resultWithBase(98, { bonus: true }), 98, 100, 'S'],
    ['base 100 + bonus 5 is capped at 100', resultWithBase(100, { bonus: true }), 100, 100, 'S'],
    ['87 + 5 = 92 (S)', resultWithBase(87, { bonus: true }), 87, 92, 'S'],
    ['75 + 5 = 80 (A)', resultWithBase(75, { bonus: true }), 75, 80, 'A'],
    ['69.99 is C', resultWithBase(69.99), 69.99, 69.99, 'C'],
    ['70 is B', resultWithBase(70), 70, 70, 'B'],
    ['39.99 is U', resultWithBase(39.99), 39.99, 39.99, 'U'],
  ])('%s', (_label, result, base, finalScore, grade) => {
    expect(result.base).toBeCloseTo(base, 10)
    expect(result.finalScore).toBeCloseTo(finalScore, 10)
    expect(result.grade?.current?.letter).toBe(grade)
  })

  it('keeps the published component maxima and rejects excess values', () => {
    expect(vivaMarksInput('40').kind).toBe('value')
    expect(vivaMarksInput('40.01').kind).toBe('invalid')
    expect(projectResult(marksInput({ notebookMarks: '5.1' })).finalScore).toBeNull()
    expect(projectResult(marksInput({ milestoneMarks: '10.1' })).finalScore).toBeNull()
    expect(projectResult(marksInput({ best: '-1' })).finalScore).toBeNull()
    expect(projectResult(marksInput({ vivaMarks: 'abc' })).finalScore).toBeNull()
  })

  it('enforces the project report maximum independently of submission', () => {
    expect(projectReportInput('0').kind).toBe('value')
    expect(projectReportInput('10').kind).toBe('value')
    expect(projectReportInput('10.01')).toMatchObject({ kind: 'invalid', message: 'Enter a value of 10 or less.' })
    expect(projectResult(marksInput({ projectReportMarks: '12' }))).toMatchObject({
      projectReport: null, reportSubmission: 5, reportTotal: null, base: null, finalScore: null, grade: null,
    })
  })

  it.each([
    ['yes', 5, 15, 100],
    ['no', 0, 10, 95],
    ['', null, null, null],
  ] as const)('uses binary submission %j in the breakdown and final score', (reportSubmitted, reportSubmission, reportTotal, finalScore) => {
    expect(projectResult(marksInput({ reportSubmitted }))).toMatchObject({ projectReport: 10, reportSubmission, reportTotal, finalScore })
  })

  it('applies the optional deployment bonus only when confirmed', () => {
    const without = projectResult(marksInput({ deploymentBonus: false }))
    const withBonus = projectResult(marksInput({ deploymentBonus: true }))
    expect(without.base).toBe(100)
    expect(without.finalScore).toBe(100)
    expect(without.bonus.marks).toBe(0)
    expect(withBonus.bonus.marks).toBe(5)
    expect(withBonus.finalScore).toBe(100)
  })

  it('restores valid stored inputs safely', () => {
    expect(restoreDlInputs(null)).toEqual(dlDefaults)
    expect(restoreDlInputs({ kaggleMarks: 24, cutoff: 'met', vivaMarks: '30', deploymentBonus: true, registration: 'met', example: true })).toMatchObject({
      best: '', cutoff: '', topScore: '', cutoffConfirmed: 'met', vivaMarks: '30', deploymentBonus: true, registration: 'met', example: true,
    })
    expect(restoreDlInputs({ best: '0.80000123', cutoff: 0.65, topScore: '0.95', reportSubmitted: 'no' })).toMatchObject({
      best: '0.80000123', cutoff: '0.65', topScore: '0.95', reportSubmitted: 'no',
    })
    expect(restoreDlInputs({ reportSubmissionMarks: '4' }).reportSubmitted).toBe('')
    expect(restoreDlInputs({ reportSubmissionMarks: 2.5 }).reportSubmitted).toBe('')
    expect(restoreDlInputs({ reportSubmissionMarks: 5 }).reportSubmitted).toBe('yes')
    expect(restoreDlInputs({ reportSubmissionMarks: '0.00' }).reportSubmitted).toBe('no')
    expect(restoreDlInputs({ reportSubmissionMarks: '5', reportSubmitted: '' }).reportSubmitted).toBe('')
  })
})

describe('DL & GenAI passing and viva policy', () => {
  it.each([
    [0, 'redo'], [14.99, 'redo'], [15, 'discretion'], [19.99, 'discretion'],
    [20, 'not-applied'], [23, 'not-applied'], [25, 'not-applied'], [40, 'not-applied'], [null, 'pending'],
  ] as const)('classifies an officially failed viva of %s as %s', (viva, level) => {
    expect(vivaPolicyFor(viva, true).level).toBe(level)
    expect(vivaPolicyFor(viva, false).level).toBe('not-applied')
  })

  it('keeps passing independent from grade at the 50 and 40 boundaries', () => {
    const total50 = resultWithBase(50, { viva: 25 })
    expect(total50.grade?.current?.letter).toBe('D')
    expect(total50.eligibility.overall).toBe('met')
    expect(total50.eligibility.standardPass).toBe(true)

    const total49 = resultWithBase(49, { viva: 25 })
    expect(total49.grade?.current?.letter).toBe('E')
    expect(total49.eligibility.overall).toBe('unmet')
    expect(total49.eligibility.standardPass).toBe(false)

    const total3999 = resultWithBase(39.99, { viva: 25 })
    expect(total3999.grade?.current?.letter).toBe('U')
    expect(total3999.eligibility.overall).toBe('unmet')
  })

  it.each([
    [19, 'unmet'], [20, 'met'], [23, 'met'], [25, 'met'], [40, 'met'],
  ] as const)('marks %s/40 as %s without invoking the failed-viva policy', (viva, status) => {
    const { eligibility } = resultWithBase(60, { viva })
    expect(eligibility.requirements).toContainEqual(expect.objectContaining({ key: 'viva', status }))
    expect(eligibility.overall).toBe(status)
    expect(eligibility.standardPass).toBe(status === 'met')
    expect(eligibility.policy.level).toBe('not-applied')
  })

  it('keeps the projected grade and copied guidance free of automatic discretion at 23/40', () => {
    const inputs = { ...dlExample, vivaMarks: '23' }
    const result = projectResult(inputs)
    expect(result.grade?.current.letter).toBe('A')
    expect(scoreText(result, inputs)).not.toContain('discretion')
  })

  it('reports policy outcomes separately from numerical marks and other project requirements', () => {
    const failed = { vivaOfficiallyFailed: true }
    const viva19 = resultWithBase(60, { viva: 19, overrides: failed })
    expect(viva19.eligibility).toMatchObject({ vivaStatus: 'unmet', standardPass: false, overall: 'discretion' })

    expect(resultWithBase(60, { viva: 14.99, overrides: failed }).eligibility.overall).toBe('unmet')
    expect(resultWithBase(49, { viva: 23, overrides: failed }).eligibility.overall).toBe('unmet')
    expect(resultWithBase(60, { viva: 23, overrides: { ...failed, registration: 'pending' } }).eligibility.overall).toBe('pending')
  })

  it.each([20, 23, 25, 40])('uses neutral course-team guidance for a reported failure at %s/40', (viva) => {
    const inputs = marksInput({ vivaMarks: String(viva), vivaOfficiallyFailed: true })
    const result = projectResult(inputs)
    expect(result.eligibility).toMatchObject({ vivaStatus: 'met', standardPass: true, overall: 'pending', policy: { level: 'not-applied' } })
    const summary = scoreText(result, inputs)
    expect(summary).toContain('Confirm your viva outcome with the course team')
    expect(summary).not.toContain('discretion')
    expect(result.grade?.current.letter).toBe(gradeFor(60 + viva).current.letter)
  })

  it('restores only explicitly reported official viva failures', () => {
    expect(restoreDlInputs({ vivaMarks: '19' }).vivaOfficiallyFailed).toBe(false)
    expect(restoreDlInputs({ vivaOfficiallyFailed: 'true' }).vivaOfficiallyFailed).toBe(false)
    expect(restoreDlInputs({ vivaOfficiallyFailed: true }).vivaOfficiallyFailed).toBe(true)
  })

  it('requires all other official checklist items to be met', () => {
    expect(projectResult(dlExample).eligibility.overall).toBe('met')
    expect(projectResult({ ...dlExample, registration: 'pending' }).eligibility.overall).toBe('pending')
    expect(projectResult({ ...dlExample, vivaMarks: '18', registration: 'pending' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...dlExample, cutoffConfirmed: 'unmet' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...dlExample, milestonesEligibility: 'unmet' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...dlExample, levelOne: 'unmet' }).eligibility.overall).toBe('unmet')
  })

  it('returns incomplete results when required marks are missing', () => {
    expect(projectResult(dlDefaults)).toMatchObject({ base: null, finalScore: null, grade: null, eligibility: { overall: 'pending' } })
    expect(projectResult(marksInput({ vivaMarks: '' })).eligibility.overall).toBe('pending')
    expect(projectResult(marksInput({ vivaMarks: '', vivaOfficiallyFailed: true })).eligibility.policy.level).toBe('pending')
  })

  it('uses the confirmed shared grade boundaries', () => {
    expect(gradeFor(90).current.letter).toBe('S')
    expect(gradeFor(80).current.letter).toBe('A')
    expect(gradeFor(70).current.letter).toBe('B')
    expect(gradeFor(60).current.letter).toBe('C')
    expect(gradeFor(50).current.letter).toBe('D')
    expect(gradeFor(40).current.letter).toBe('E')
    expect(gradeFor(39.99).current.letter).toBe('U')
  })
})
