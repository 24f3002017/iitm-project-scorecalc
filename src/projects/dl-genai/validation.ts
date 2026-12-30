import { numberInput } from '../../lib/validation'
import { dlConfig as d } from './config'
import type { ReportSubmission } from './types'

export const notebookMarksInput = (raw: string) => numberInput(raw, { max: d.notebookMax })
export const projectReportInput = (raw: string) => numberInput(raw, { max: d.projectReportMax })
export const reportSubmissionMarks = (status: ReportSubmission) => status === 'yes' ? d.reportSubmissionMax : status === 'no' ? 0 : null
export const vivaMarksInput = (raw: string) => numberInput(raw, { max: d.vivaMax })
export const milestoneMarksInput = (raw: string) => numberInput(raw, { max: d.milestoneMax })
