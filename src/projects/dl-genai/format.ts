import { gradeLabel } from '../../config/grading'
import { estimateDisclaimer, independence, marks, statusLabels } from '../../lib/format'
import { dlConfig as d } from './config'
import type { DlResult } from './calculations'
import type { DlInputs, DlPassStatus } from './types'

export const dlPassLabels: Record<DlPassStatus, string> = {
  met: 'Meets standard criteria',
  discretion: 'Viva Policy discretion',
  unmet: 'Not met',
  pending: 'Pending',
}

export function scoreText(result: DlResult, inputs: DlInputs) {
  const { base, bonus, finalScore, grade, eligibility } = result
  const score = (value: number | null, max: number) => `${marks(value)}/${max}`
  return [
    `IITM BS Project Score Calculator, DL & GenAI ${d.term}`,
    inputs.example ? 'Hypothetical example' : '',
    `Kaggle performance: ${score(result.kaggle, d.kaggleMax)}`,
    `Notebook & code quality: ${score(result.notebook, d.notebookMax)}`,
    `Project report: ${score(result.projectReport, d.projectReportMax)}`,
    `Report submission: ${score(result.reportSubmission, d.reportSubmissionMax)}`,
    `Report total: ${score(result.reportTotal, d.reportMax)}`,
    `Level-2 viva: ${score(result.viva, d.vivaMax)}`,
    `Milestones: ${score(result.milestones, d.milestoneMax)}`,
    `Base score: ${score(base, d.baseMax)}`,
    `Deployment bonus: ${marks(bonus.marks)}`,
    `Final score: ${finalScore === null ? 'Incomplete' : score(finalScore, d.finalMax)}`,
    `Projected grade: ${grade ? gradeLabel(grade.current) : 'Incomplete'}`,
    `Passing status: ${dlPassLabels[eligibility.overall]} (${eligibility.met}/${eligibility.requirements.length} standard requirements met)`,
    ...eligibility.requirements.map(({ name, status }) => `  ${name}: ${statusLabels[status]}`),
    `Viva Policy: ${eligibility.policy.title}. ${eligibility.policy.description}`,
    '',
    independence,
    estimateDisclaimer,
  ].filter((line, index) => index !== 1 || line !== '').join('\n')
}
