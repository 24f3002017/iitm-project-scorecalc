import { atLeast, gradeFor, type Grade } from '../../config/grading'
import { sumMarks, valueOf } from '../../lib/validation'
import { leaderboardResult } from '../../lib/leaderboard'
import type { Status } from '../../types'
import { dlConfig as d } from './config'
import type { DlInputs, DlPassStatus, VivaPolicyLevel } from './types'
import { milestoneMarksInput, notebookMarksInput, projectReportInput, reportSubmissionMarks, vivaMarksInput } from './validation'

export interface VivaPolicy {
  level: VivaPolicyLevel
  title: string
  description: string
}

export function vivaPolicyFor(viva: number | null): VivaPolicy {
  if (viva === null) {
    return {
      level: 'pending',
      title: 'Viva policy pending',
      description: `Enter Level-2 viva marks to check the ${d.vivaDiscretionFloor}/40 and ${d.vivaDiscretionBelow}/40 policy thresholds.`,
    }
  }
  if (viva < d.vivaDiscretionFloor) {
    return {
      level: 'redo',
      title: 'Below 15/40: U grade and redo',
      description: `The Viva Policy specifies a U grade and project redo with full fee for a Level-2 viva below ${d.vivaDiscretionFloor}/40.`,
    }
  }
  if (viva < d.vivaDiscretionBelow) {
    return {
      level: 'discretion',
      title: viva < d.vivaMinimum ? '15 to below 25/40: instructor discretion' : '20 to below 25/40: instructor discretion',
      description: viva < d.vivaMinimum
        ? `The standard viva minimum is ${d.vivaMinimum}/40. The Viva Policy allows a 15 to below 25 score to be passed with a D/E grade at the instructor’s discretion.`
        : `The standard ${d.vivaMinimum}/40 minimum is met, but scores below ${d.vivaDiscretionBelow}/40 fall in the Viva Policy’s 15 to below 25 instructor-discretion band; the final grade may be limited to D/E.`,
    }
  }
  return {
    level: 'standard',
    title: '25/40 or higher: standard policy',
    description: `Above the Viva Policy’s 15 to below 25 instructor-discretion band. The standard passing criteria still require at least ${d.vivaMinimum}/40 in the viva and ${d.passingMinimum}/100 overall.`,
  }
}

export function dlPassingEligibility(inputs: DlInputs, finalScore: number | null, viva: number | null, cutoffReached: boolean | null) {
  const totalStatus: Status = finalScore === null ? 'pending' : atLeast(finalScore, d.passingMinimum) ? 'met' : 'unmet'
  const vivaStatus: Status = viva === null ? 'pending' : atLeast(viva, d.vivaMinimum) ? 'met' : 'unmet'
  const cutoffStatus: Status = cutoffReached === false || inputs.cutoffConfirmed === 'unmet'
    ? 'unmet' : cutoffReached === null ? 'pending' : inputs.cutoffConfirmed
  const requirements = [
    { key: 'registration', name: 'Project registration complete', status: inputs.registration },
    { key: 'cutoff', name: 'Official Kaggle cutoff achieved with a trained model', status: cutoffStatus },
    { key: 'milestones', name: `At least ${d.milestoneMinimum} of ${d.milestoneTotal} milestones submitted`, status: inputs.milestonesEligibility },
    { key: 'levelOne', name: 'Level-1 viva cleared', status: inputs.levelOne },
    { key: 'total', name: `Final score at least ${d.passingMinimum}/100`, status: totalStatus },
    { key: 'viva', name: `Level-2 viva at least ${d.vivaMinimum}/40`, status: vivaStatus },
  ] as const
  const met = requirements.filter(({ status }) => status === 'met').length
  const pending = requirements.some(({ status }) => status === 'pending')
  const hardUnmet = inputs.registration === 'unmet' || cutoffStatus === 'unmet' || inputs.milestonesEligibility === 'unmet'
    || inputs.levelOne === 'unmet' || totalStatus === 'unmet' || (viva !== null && viva < d.vivaDiscretionFloor)
  const policy = vivaPolicyFor(viva)
  const overall: DlPassStatus = hardUnmet ? 'unmet'
    : pending || policy.level === 'pending' ? 'pending'
      : policy.level === 'discretion' ? 'discretion'
        : 'met'
  const standardPass = pending ? null : requirements.every(({ status }) => status === 'met')
  return { requirements, met, overall, policy, standardPass }
}

export function projectResult(inputs: DlInputs) {
  const scores = leaderboardResult(inputs)
  const kaggle = scores.leaderboard?.marks ?? null
  const cutoffReached = scores.leaderboard && scores.best !== null && scores.cutoff !== null ? scores.best >= scores.cutoff : null
  const notebook = valueOf(notebookMarksInput(inputs.notebookMarks))
  const projectReport = valueOf(projectReportInput(inputs.projectReportMarks))
  const reportSubmission = reportSubmissionMarks(inputs.reportSubmitted)
  const reportTotal = sumMarks([projectReport, reportSubmission])
  const viva = valueOf(vivaMarksInput(inputs.vivaMarks))
  const milestones = valueOf(milestoneMarksInput(inputs.milestoneMarks))
  const bonus = {
    marks: inputs.deploymentBonus ? d.bonusMax : 0,
    reason: inputs.deploymentBonus
      ? `Confirmed deployment bonus: +${d.bonusMax} marks, capped so the final score does not exceed ${d.finalMax}.`
      : 'No confirmed deployment bonus is added to the score.',
  }
  const base = sumMarks([kaggle, notebook, reportTotal, viva, milestones])
  const finalScore = base === null ? null : Math.min(d.finalMax, base + bonus.marks)
  const grade: { current: Grade; next: Grade | null; needed: number | null } | null = finalScore === null ? null : gradeFor(finalScore)
  const eligibility = dlPassingEligibility(inputs, finalScore, viva, cutoffReached)
  return {
    ...scores, cutoffReached, kaggle, notebook, projectReport, reportSubmission,
    reportTotal, viva, milestones, bonus, base, finalScore, maximum: d.finalMax, grade, eligibility,
  }
}

export type DlResult = ReturnType<typeof projectResult>
