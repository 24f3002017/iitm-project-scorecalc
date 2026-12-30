import { statuses } from '../../types'
import type { DlInputs } from './types'

export const dlDefaults: DlInputs = {
  kaggleMarks: '', notebookMarks: '', projectReportMarks: '', reportSubmissionMarks: '',
  vivaMarks: '', milestoneMarks: '', deploymentBonus: false,
  registration: 'pending', cutoff: 'pending', milestonesEligibility: 'pending', levelOne: 'pending',
  example: false,
}

export const dlExample: DlInputs = {
  ...dlDefaults,
  kaggleMarks: '27', notebookMarks: '4.5', projectReportMarks: '9.5', reportSubmissionMarks: '4',
  vivaMarks: '34', milestoneMarks: '8', deploymentBonus: true,
  registration: 'met', cutoff: 'met', milestonesEligibility: 'met', levelOne: 'met',
  example: true,
}

export function restoreDlInputs(stored: unknown): DlInputs {
  if (!stored || typeof stored !== 'object') return dlDefaults
  const data = stored as Record<string, unknown>
  const clean = { ...dlDefaults }
  const markFields = ['kaggleMarks', 'notebookMarks', 'projectReportMarks', 'reportSubmissionMarks', 'vivaMarks', 'milestoneMarks'] as const
  for (const field of markFields) {
    const value = data[field]
    if (typeof value === 'number' && Number.isFinite(value)) clean[field] = String(value)
    if (typeof value === 'string' && value.length <= 64) clean[field] = value
  }
  const statusFields = ['registration', 'cutoff', 'milestonesEligibility', 'levelOne'] as const
  for (const field of statusFields) {
    const status = statuses.find((status) => status === data[field])
    if (status) clean[field] = status
  }
  clean.deploymentBonus = data.deploymentBonus === true
  clean.example = data.example === true
  return clean
}
