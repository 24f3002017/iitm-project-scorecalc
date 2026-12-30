import type { Grade, GradeLetter } from '../config/grading'
import type { Status } from '../types'

export const statusLabels: Record<Status, string> = { met: 'Met', unmet: 'Not met', pending: 'Pending' }

export function marks(value: number | null) {
  return value === null ? '—' : value.toFixed(2)
}

export const independence = 'IITM BS Project Score Calculator is an independent, student-made project. It is not an official IIT Madras portal and is not affiliated with or endorsed by IIT Madras.'
export const estimateDisclaimer = 'All calculations and grade predictions are estimates for informational purposes only. Refer to the official project guidelines and published results for final evaluation.'

export function gradeLetter(grade: Grade | null): GradeLetter | '—' {
  return grade ? grade.letter : '—'
}
