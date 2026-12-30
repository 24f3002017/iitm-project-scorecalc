import type { competition } from './config'
import type { MarkSource, Status } from '../../types'

export type TheoryTerm = keyof typeof competition.theoryTerms
export type VivaBatch = 'unknown' | 'batch1' | 'batch2'

export interface MlpInputs {
  best: string
  cutoff: string
  submissions: string
  maximumSubmissions: string
  topTwenty: boolean
  milestones: number | null
  notebook: string
  notebookSource: MarkSource
  viva: string
  vivaSource: MarkSource
  theory: TheoryTerm | ''
  batch: VivaBatch
  bonusEligibility: Status
  penalty: string
  registration: Status
  cutoffDeadline: Status
  levelOne: Status
  levelTwo: Status
  targetLeaderboard: string
  example: boolean
}

export type UpdateMlpInput = <K extends keyof MlpInputs>(key: K, value: MlpInputs[K]) => void
