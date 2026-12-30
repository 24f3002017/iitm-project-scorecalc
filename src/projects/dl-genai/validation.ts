import { numberInput } from '../../lib/validation'
import type { Validation } from '../../types'
import { dlConfig as d } from './config'
import type { DlInputs } from './types'

export const kaggleMarksInput = (raw: string) => numberInput(raw, { max: d.kaggleMax })
export const notebookMarksInput = (raw: string) => numberInput(raw, { max: d.notebookMax })
export const projectReportInput = (raw: string) => numberInput(raw, { max: d.projectReportMax })
export const reportSubmissionInput = (raw: string) => numberInput(raw, { max: d.reportSubmissionMax })
export const vivaMarksInput = (raw: string) => numberInput(raw, { max: d.vivaMax })
export const milestoneMarksInput = (raw: string) => numberInput(raw, { max: d.milestoneMax })

export type ReportValidation = Validation<{ projectReport: number; reportSubmission: number; total: number }>

export function reportPair(inputs: Pick<DlInputs, 'projectReportMarks' | 'reportSubmissionMarks'>): ReportValidation {
  const projectReport = projectReportInput(inputs.projectReportMarks)
  const reportSubmission = reportSubmissionInput(inputs.reportSubmissionMarks)
  if (projectReport.kind === 'invalid') return projectReport
  if (reportSubmission.kind === 'invalid') return reportSubmission
  if (projectReport.kind === 'missing' || reportSubmission.kind === 'missing') return { kind: 'missing' }
  return {
    kind: 'value',
    value: {
      projectReport: projectReport.value,
      reportSubmission: reportSubmission.value,
      total: projectReport.value + reportSubmission.value,
    },
  }
}