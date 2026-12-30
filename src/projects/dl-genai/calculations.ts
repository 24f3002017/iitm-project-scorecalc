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

export function vivaPolicyFor(viva: number | null, officiallyFailed: boolean): VivaPolicy {
  if (!officiallyFailed) {
    return {
      level: 'not-applied',
      title: 'No official viva failure reported',
      description: 'The calculator checks the numerical viva minimum separately. Marks alone do not trigger the failed-viva policy.',
    }
  }
  if (viva === null) {
    return {
      level: 'pending',
      title: 'Viva policy pending',
      description: 'Enter your official Level-2 viva marks to check which rule applies.',
    }
  }
  if (viva < d.vivaDiscretionFloor) {
    return {
      level: 'redo',
      title: 'U grade under the failed-viva policy',
      description: `The policy specifies a U grade and project redo with full fee for an officially failed Level-2 viva below ${d.vivaDiscretionFloor}/${d.vivaMax}.`,
    }
  }
  if (viva < d.vivaMinimum) {
    return {
      level: 'discretion',
      title: 'Official viva failure: instructor discretion',
      description: `For an officially failed Level-2 viva from ${d.vivaDiscretionFloor} to below ${d.vivaMinimum}/${d.vivaMax}, an instructor may award a D or E. The projected grade still reflects the calculated marks.`,
    }
  }
  return {
    level: 'not-applied',
    title: 'Confirm your viva outcome with the course team',
    description: `Your marks meet the numerical minimum of ${d.vivaMinimum}/${d.vivaMax}, but you reported an official viva failure. Ask the course team to confirm your outcome.`,
  }
}

export function dlPassingEligibility(inputs: DlInputs, finalScore: number | null, viva: number | null, cutoffReached: boolean | null) {
  const totalStatus: Status = finalScore === null ? 'pending' : atLeast(finalScore, d.passingMinimum) ? 'met' : 'unmet'
  const vivaStatus: Status = viva === null ? 'pending' : viva >= d.vivaMinimum ? 'met' : 'unmet'
  const cutoffStatus: Status = cutoffReached === false || inputs.cutoffConfirmed === 'unmet'
    ? 'unmet' : cutoffReached === null ? 'pending' : inputs.cutoffConfirmed
  const requirements = [
    { key: 'registration', name: 'Project registration complete', status: inputs.registration },
    { key: 'cutoff', name: 'Official Kaggle cutoff achieved with a trained model', status: cutoffStatus },
    { key: 'milestones', name: `At least ${d.milestoneMinimum} of ${d.milestoneTotal} milestones submitted`, status: inputs.milestonesEligibility },
    { key: 'levelOne', name: 'Level-1 viva cleared', status: inputs.levelOne },
    { key: 'total', name: `Final score at least ${d.passingMinimum}/100`, status: totalStatus },
    { key: 'viva', name: `Level-2 viva at least ${d.vivaMinimum}/${d.vivaMax}`, status: vivaStatus },
  ] as const
  const met = requirements.filter(({ status }) => status === 'met').length
  const pending = requirements.some(({ status }) => status === 'pending')
  const otherRequirementUnmet = requirements.some(({ key, status }) => key !== 'viva' && status === 'unmet')
  const standardUnmet = otherRequirementUnmet || vivaStatus === 'unmet'
  const standardPass = standardUnmet ? false : pending ? null : true
  const policy = vivaPolicyFor(viva, inputs.vivaOfficiallyFailed)
  let overall: DlPassStatus = standardUnmet ? 'unmet' : pending ? 'pending' : 'met'
  if (inputs.vivaOfficiallyFailed) {
    if (otherRequirementUnmet || policy.level === 'redo') overall = 'unmet'
    else if (pending || policy.level !== 'discretion') overall = 'pending'
    else overall = 'discretion'
  }
  return { requirements, met, overall, policy, standardPass, vivaStatus }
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
