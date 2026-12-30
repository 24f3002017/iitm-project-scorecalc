import { describe, expect, it } from 'vitest'
import { gradeFor } from '../../config/grading'
import { projectResult, vivaPolicyFor } from './calculations'
import { dlDefaults, dlExample, restoreDlInputs } from './inputs'
import {
  kaggleMarksInput, projectReportInput, reportPair, reportSubmissionInput, vivaMarksInput,
} from './validation'

function marksInput(overrides: Partial<Parameters<typeof projectResult>[0]> = {}) {
  return {
    ...dlDefaults,
    kaggleMarks: '30', notebookMarks: '5', projectReportMarks: '10', reportSubmissionMarks: '5',
    vivaMarks: '40', milestoneMarks: '10', registration: 'met' as const, cutoff: 'met' as const,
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
  const projectReport = Math.min(10, report)
  const reportSubmission = report - projectReport
  const milestones = Math.min(10, Math.max(0, remaining - kaggle - notebook - report))
  return projectResult(marksInput({
    kaggleMarks: String(kaggle), notebookMarks: String(notebook),
    projectReportMarks: String(projectReport), reportSubmissionMarks: String(reportSubmission),
    vivaMarks: String(viva), milestoneMarks: String(milestones),
    deploymentBonus: options.bonus ?? false, ...options.overrides,
  }))
}

describe('DL & GenAI formula', () => {
  it('adds components into a base score and final score', () => {
    const result = projectResult(dlExample)
    expect(result.base).toBeCloseTo(87, 12)
    expect(result.finalScore).toBe(92)
    expect(result.maximum).toBe(100)
    expect(result.grade?.current?.letter).toBe('S')
    expect(result.eligibility.overall).toBe('met')
  })

  it('keeps the confirmed report inputs and totals in the example', () => {
    const result = projectResult(dlExample)
    expect(result.projectReport).toBe(9.5)
    expect(result.reportSubmission).toBe(4)
    expect(result.reportTotal).toBe(13.5)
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
    expect(kaggleMarksInput('30').kind).toBe('value')
    expect(kaggleMarksInput('30.01').kind).toBe('invalid')
    expect(vivaMarksInput('40').kind).toBe('value')
    expect(vivaMarksInput('40.01').kind).toBe('invalid')
    expect(projectResult(marksInput({ notebookMarks: '5.1' })).finalScore).toBeNull()
    expect(projectResult(marksInput({ milestoneMarks: '10.1' })).finalScore).toBeNull()
    expect(projectResult(marksInput({ kaggleMarks: '-1' })).finalScore).toBeNull()
    expect(projectResult(marksInput({ vivaMarks: 'abc' })).finalScore).toBeNull()
  })

  it('enforces the individual project report and report submission maxima', () => {
    expect(projectReportInput('0').kind).toBe('value')
    expect(projectReportInput('10').kind).toBe('value')
    const reportTooHigh = projectReportInput('10.01')
    expect(reportTooHigh).toMatchObject({ kind: 'invalid', message: 'Enter a value of 10 or less.' })
    expect(reportSubmissionInput('0').kind).toBe('value')
    expect(reportSubmissionInput('5').kind).toBe('value')
    const submissionTooHigh = reportSubmissionInput('5.01')
    expect(submissionTooHigh).toMatchObject({ kind: 'invalid', message: 'Enter a value of 5 or less.' })

    const validPair = reportPair({ projectReportMarks: '10', reportSubmissionMarks: '5' })
    expect(validPair).toMatchObject({ kind: 'value', value: { projectReport: 10, reportSubmission: 5, total: 15 } })
    expect(reportPair({ projectReportMarks: '', reportSubmissionMarks: '5' }).kind).toBe('missing')
    expect(reportPair({ projectReportMarks: '10', reportSubmissionMarks: '' }).kind).toBe('missing')
    expect(reportPair({ projectReportMarks: '-1', reportSubmissionMarks: '5' }).kind).toBe('invalid')
    expect(reportPair({ projectReportMarks: '10.01', reportSubmissionMarks: '0' }).kind).toBe('invalid')
    expect(reportPair({ projectReportMarks: '0', reportSubmissionMarks: '5.01' }).kind).toBe('invalid')
    expect(reportPair({ projectReportMarks: '10', reportSubmissionMarks: '5' }).kind).toBe('value')

    expect(projectResult(marksInput({ projectReportMarks: '10', reportSubmissionMarks: '5' })).base).toBe(100)
    expect(projectResult(marksInput({ projectReportMarks: '0', reportSubmissionMarks: '0' })).base).toBe(85)

    for (const overrides of [
      { projectReportMarks: '10.01' }, { projectReportMarks: '12', reportSubmissionMarks: '4' },
      { projectReportMarks: '0', reportSubmissionMarks: '5.01' }, { projectReportMarks: '9', reportSubmissionMarks: '6' },
    ]) {
      const invalid = projectResult(marksInput(overrides))
      expect(invalid.base).toBeNull()
      expect(invalid.finalScore).toBeNull()
      expect(invalid.grade).toBeNull()
      expect(invalid.reportValidation.kind).toBe('invalid')
    }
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
    expect(restoreDlInputs({ kaggleMarks: 24, vivaMarks: '30', deploymentBonus: true, registration: 'met', example: true })).toMatchObject({
      kaggleMarks: '24', vivaMarks: '30', deploymentBonus: true, registration: 'met', example: true,
    })
    expect(restoreDlInputs({ kaggleMarks: '<bad>', registration: 'bogus', vivaMarks: { x: 1 } })).toMatchObject({
      kaggleMarks: '<bad>', registration: 'pending', vivaMarks: '',
    })
  })
})

describe('DL & GenAI passing and viva policy', () => {
  it.each([
    [0, 'redo'], [14.99, 'redo'], [15, 'discretion'], [19.99, 'discretion'],
    [20, 'discretion'], [24.99, 'discretion'], [25, 'standard'], [40, 'standard'], [null, 'pending'],
  ] as const)('classifies viva %s as %s', (viva, level) => {
    expect(vivaPolicyFor(viva).level).toBe(level)
  })

  it('keeps passing independent from grade at the 50 and 40 boundaries', () => {
    const total50 = resultWithBase(50, { viva: 25, overrides: { cutoff: 'met', registration: 'met', milestonesEligibility: 'met', levelOne: 'met' } })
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

  it('evaluates the standard viva minimum and instructor discretion separately', () => {
    const viva1999 = resultWithBase(60, { viva: 19.99 })
    expect(viva1999.eligibility.requirements.find((item) => item.key === 'viva')?.status).toBe('unmet')
    expect(viva1999.eligibility.overall).toBe('discretion')
    expect(viva1999.eligibility.standardPass).toBe(false)
    expect(viva1999.eligibility.policy.level).toBe('discretion')

    const viva20 = resultWithBase(60, { viva: 20 })
    expect(viva20.eligibility.requirements.find((item) => item.key === 'viva')?.status).toBe('met')
    expect(viva20.eligibility.overall).toBe('discretion')
    expect(viva20.eligibility.standardPass).toBe(true)
    expect(viva20.eligibility.policy.level).toBe('discretion')

    const viva15 = resultWithBase(60, { viva: 15 })
    expect(viva15.eligibility.overall).toBe('discretion')
    expect(viva15.eligibility.policy.level).toBe('discretion')

    const viva1499 = resultWithBase(60, { viva: 14.99 })
    expect(viva1499.eligibility.overall).toBe('unmet')
    expect(viva1499.eligibility.policy.level).toBe('redo')

    const viva25 = resultWithBase(60, { viva: 25 })
    expect(viva25.eligibility.overall).toBe('met')
    expect(viva25.eligibility.standardPass).toBe(true)
  })

  it('requires all other official checklist items to be met', () => {
    expect(projectResult(dlExample).eligibility.overall).toBe('met')
    expect(projectResult({ ...dlExample, registration: 'pending' }).eligibility.overall).toBe('pending')
    expect(projectResult({ ...dlExample, vivaMarks: '18', registration: 'pending' }).eligibility.overall).toBe('pending')
    expect(projectResult({ ...dlExample, cutoff: 'unmet' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...dlExample, milestonesEligibility: 'unmet' }).eligibility.overall).toBe('unmet')
    expect(projectResult({ ...dlExample, levelOne: 'unmet' }).eligibility.overall).toBe('unmet')
  })

  it('returns incomplete results when required marks are missing', () => {
    expect(projectResult(dlDefaults)).toMatchObject({ base: null, finalScore: null, grade: null, eligibility: { overall: 'pending' } })
    expect(projectResult(marksInput({ vivaMarks: '' })).eligibility.overall).toBe('pending')
    expect(projectResult(marksInput({ vivaMarks: '' })).eligibility.policy.level).toBe('pending')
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
