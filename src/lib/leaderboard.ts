import { atLeast } from '../config/grading'
import { numberInput, valueOf } from './validation'
import type { Validation } from '../types'

export const leaderboardMax = 30

export interface LeaderboardInputs {
  best: string
  cutoff: string
  topScore: string
  targetLeaderboard: string
}

export const leaderboardDefaults: LeaderboardInputs = {
  best: '', cutoff: '', topScore: '', targetLeaderboard: '25',
}

export function leaderboardMarks(best: number, cutoff: number, top: number) {
  if (![best, cutoff, top].every(Number.isFinite) || best < 0 || cutoff < 0 || top <= cutoff || best > top) return null
  const marks = Math.max(0, Math.min(leaderboardMax, leaderboardMax * ((best - cutoff) / (top - cutoff))))
  return { marks, percentage: 100 * marks / leaderboardMax, crossed: best > cutoff }
}

export function leaderboardResult(inputs: LeaderboardInputs) {
  let bestInput = numberInput(inputs.best)
  const cutoffInput = numberInput(inputs.cutoff)
  let topInput = numberInput(inputs.topScore)
  const cutoff = valueOf(cutoffInput)
  const top = valueOf(topInput)
  if (top !== null && cutoff !== null && top <= cutoff) {
    topInput = { kind: 'invalid', message: 'The top leaderboard score must be greater than the cutoff.' }
  }
  if (bestInput.kind === 'value' && top !== null && bestInput.value > top) {
    bestInput = { kind: 'invalid', message: 'Your best score cannot exceed the top leaderboard score.' }
  }
  const best = valueOf(bestInput)
  const validTop = valueOf(topInput)
  const leaderboard = best !== null && cutoff !== null && validTop !== null ? leaderboardMarks(best, cutoff, validTop) : null
  return { best, cutoff, top: validTop, leaderboard, fields: { best: bestInput, cutoff: cutoffInput, topScore: topInput } }
}

export type LeaderboardResult = ReturnType<typeof leaderboardResult>

export const targetInput = (raw: string): Validation => numberInput(raw, { max: leaderboardMax })

export function reverseLeaderboard(target: number, cutoff: number, top: number, current: number | null) {
  if (valueOf(targetInput(String(target))) === null || !leaderboardMarks(cutoff, cutoff, top)) return null
  const required = target === leaderboardMax ? top : cutoff + (target / leaderboardMax) * (top - cutoff)
  if (current === null) return { required, improvement: null, achieved: null }
  const marks = leaderboardMarks(current, cutoff, top)
  if (!marks) return { required, improvement: null, achieved: null }
  const achieved = target === 0 ? current >= cutoff : atLeast(marks.marks, target)
  return { required, improvement: achieved ? 0 : Math.max(0, required - current), achieved }
}

export function leaderboardScoreLines(inputs: LeaderboardInputs) {
  return [
    `Kaggle score: ${inputs.best.trim() || '—'}`,
    `Official cutoff score: ${inputs.cutoff.trim() || '—'}`,
    `Top leaderboard score: ${inputs.topScore.trim() || '—'}`,
  ]
}
