import type { Status } from '../../types'
import type { LeaderboardInputs } from '../../lib/leaderboard'

export type ReportSubmission = 'yes' | 'no' | ''

export interface DlInputs extends LeaderboardInputs {
  notebookMarks: string
  projectReportMarks: string
  reportSubmitted: ReportSubmission
  vivaMarks: string
  vivaOfficiallyFailed: boolean
  milestoneMarks: string
  deploymentBonus: boolean
  registration: Status
  cutoffConfirmed: Status
  milestonesEligibility: Status
  levelOne: Status
  example: boolean
}

export type UpdateDlInput = <K extends keyof DlInputs>(key: K, value: DlInputs[K]) => void
export type DlPassStatus = Status | 'discretion'
export type VivaPolicyLevel = 'pending' | 'redo' | 'discretion' | 'not-applied'
