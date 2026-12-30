import { statuses } from '../../types'
import { leaderboardDefaults } from '../../lib/leaderboard'
import { numberInput, valueOf } from '../../lib/validation'
import { dlConfig } from './config'
import type { DlInputs } from './types'

export const dlDefaults: DlInputs = {
  ...leaderboardDefaults,
  notebookMarks: '', projectReportMarks: '', reportSubmitted: '',
  vivaMarks: '', vivaOfficiallyFailed: false, milestoneMarks: '', deploymentBonus: false,
  registration: 'pending', cutoffConfirmed: 'pending', milestonesEligibility: 'pending', levelOne: 'pending',
  example: false,
}

export const dlExample: DlInputs = {
  ...dlDefaults,
  best: '0.92', cutoff: '0.65', topScore: '0.95',
  notebookMarks: '4.5', projectReportMarks: '9.5', reportSubmitted: 'yes',
  vivaMarks: '34', milestoneMarks: '8', deploymentBonus: true,
  registration: 'met', cutoffConfirmed: 'met', milestonesEligibility: 'met', levelOne: 'met',
  example: true,
}

export function restoreDlInputs(stored: unknown): DlInputs {
  if (!stored || typeof stored !== 'object') return dlDefaults
  const data = stored as Record<string, unknown>
  const clean = { ...dlDefaults }
  const markFields = ['best', 'topScore', 'targetLeaderboard', 'notebookMarks', 'projectReportMarks', 'vivaMarks', 'milestoneMarks'] as const
  for (const field of markFields) {
    const value = data[field]
    if (typeof value === 'number' && Number.isFinite(value)) clean[field] = String(value)
    if (typeof value === 'string' && value.length <= 64) clean[field] = value
  }
  const legacyCutoff = statuses.find((status) => status === data.cutoff)
  if (typeof data.cutoff === 'string' && data.cutoff.length <= 64 && !legacyCutoff) clean.cutoff = data.cutoff
  if (typeof data.cutoff === 'number' && Number.isFinite(data.cutoff)) clean.cutoff = String(data.cutoff)
  if (legacyCutoff) clean.cutoffConfirmed = legacyCutoff
  const statusFields = ['registration', 'cutoffConfirmed', 'milestonesEligibility', 'levelOne'] as const
  for (const field of statusFields) {
    const status = statuses.find((status) => status === data[field])
    if (status) clean[field] = status
  }
  const { reportSubmitted, reportSubmissionMarks } = data
  if (reportSubmitted === 'yes' || reportSubmitted === 'no' || reportSubmitted === '') {
    clean.reportSubmitted = reportSubmitted
  } else if (typeof reportSubmissionMarks === 'string' || typeof reportSubmissionMarks === 'number') {
    const legacyMarks = valueOf(numberInput(String(reportSubmissionMarks)))
    if (legacyMarks === 0) clean.reportSubmitted = 'no'
    if (legacyMarks === dlConfig.reportSubmissionMax) clean.reportSubmitted = 'yes'
  }
  clean.deploymentBonus = data.deploymentBonus === true
  clean.vivaOfficiallyFailed = data.vivaOfficiallyFailed === true
  clean.example = data.example === true
  return clean
}
