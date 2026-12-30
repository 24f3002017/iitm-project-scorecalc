import type { Status } from '../../types'

export interface DlInputs {
  kaggleMarks: string
  notebookMarks: string
  projectReportMarks: string
  reportSubmissionMarks: string
  vivaMarks: string
  milestoneMarks: string
  deploymentBonus: boolean
  registration: Status
  cutoff: Status
  milestonesEligibility: Status
  levelOne: Status
  example: boolean
}

export type UpdateDlInput = <K extends keyof DlInputs>(key: K, value: DlInputs[K]) => void
export type DlPassStatus = Status | 'discretion'
export type VivaPolicyLevel = 'pending' | 'redo' | 'discretion' | 'standard'
