import { gradeLabel } from '../../config/grading'
import { estimateDisclaimer, independence, marks, statusLabels } from '../../lib/format'
import { leaderboardScoreLines } from '../../lib/leaderboard'
import { valueOf } from '../../lib/validation'
import { competition } from './config'
import type { ProjectResult } from './calculations'
import type { MlpInputs } from './types'

export function scoreText(result: ProjectResult, inputs: MlpInputs) {
  const { leaderboard, submission, notebook, milestones, viva, bonus, penalty, total, maximum, grade, eligibility } = result
  const score = (value: number | null, max: number | null) => `${marks(value)}${max !== null ? `/${max}` : ''}`
  return [
    'IITM BS Project Score Calculator, MLP',
    inputs.example ? 'Hypothetical example' : '',
    ...leaderboardScoreLines(inputs),
    `Leaderboard: ${score(leaderboard?.marks ?? null, competition.leaderboardMax)}`,
    `Current score vs cutoff: ${leaderboard === null ? 'Pending' : leaderboard.crossed ? 'Met' : 'Not met'}`,
    `Submissions: ${score(valueOf(submission), competition.submissionMax)}`,
    `Notebook (${inputs.notebookSource === 'actual' ? 'actual' : 'estimated'}): ${score(notebook, competition.notebookMax)}`,
    `Milestones: ${score(milestones, competition.milestoneMax)}`,
    `Level-2 viva (${inputs.vivaSource}): ${score(viva, competition.vivaMax)}`,
    `Bonus: ${bonus.marks === null ? 'Pending' : marks(bonus.marks)}`,
    `Registration penalty: ${marks(penalty)}`,
    `Estimated total: ${total === null ? 'Incomplete' : score(total, maximum)}`,
    `Grade: ${grade ? gradeLabel(grade.current) : 'Incomplete'}`,
    `Mandatory requirements: ${eligibility.met}/${eligibility.requirements.length} met (${statusLabels[eligibility.overall]})`,
    ...eligibility.requirements.map(({ name, status }) => `  ${name}: ${statusLabels[status]}`),
    '',
    independence,
    estimateDisclaimer,
  ].filter((line, index) => index !== 1 || line !== '').join('\n')
}
