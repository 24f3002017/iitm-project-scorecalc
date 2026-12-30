export const statuses = ['pending', 'met', 'unmet'] as const
export type Status = (typeof statuses)[number]
export type MarkSource = 'expected' | 'actual'

export type Validation<T = number> =
  | { kind: 'value'; value: T }
  | { kind: 'missing' }
  | { kind: 'invalid'; message: string }
