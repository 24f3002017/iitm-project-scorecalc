export const passingGrades = [
  { letter: 'S', threshold: 90 },
  { letter: 'A', threshold: 80 },
  { letter: 'B', threshold: 70 },
  { letter: 'C', threshold: 60 },
  { letter: 'D', threshold: 50 },
  { letter: 'E', threshold: 40 },
] as const

export const failGrade = { letter: 'U', threshold: 0 } as const

export type PassingGrade = (typeof passingGrades)[number]
export type Grade = PassingGrade | typeof failGrade
export type GradeLetter = Grade['letter']

export function atLeast(value: number, threshold: number) {
  // Allow for arithmetic noise from combining unrounded marking components.
  return value >= threshold || threshold - value <= 4 * Number.EPSILON * Math.abs(threshold)
}

export function gradeFor(total: number) {
  const index = passingGrades.findIndex(({ threshold }) => atLeast(total, threshold))
  if (index < 0) {
    return { current: failGrade as Grade, next: passingGrades[passingGrades.length - 1] as PassingGrade | null, needed: passingGrades[passingGrades.length - 1].threshold - total }
  }
  const current = passingGrades[index] as Grade
  const next = index === 0 ? null : (passingGrades[index - 1] as PassingGrade)
  return { current, next, needed: next ? next.threshold - total : null }
}

export function gradeLabel(grade: Grade | null) {
  if (!grade) return '—'
  return grade.letter === 'U' ? 'U (Fail)' : grade.letter
}
