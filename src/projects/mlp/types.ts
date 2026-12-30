import type { competition } from './config'
import type { MarkSource, Status } from '../../types'
import type { LeaderboardInputs } from '../../lib/leaderboard'

export type TheoryTerm = keyof typeof competition.theoryTerms | 'other'
export type VivaBatch = 'unknown' | 'batch1' | 'batch2'

export interface MlpInputs extends LeaderboardInputs {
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
  example: boolean
}

export type UpdateMlpInput = <K extends keyof MlpInputs>(key: K, value: MlpInputs[K]) => void
