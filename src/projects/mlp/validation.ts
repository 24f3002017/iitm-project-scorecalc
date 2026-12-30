import { numberInput } from '../../lib/validation'
import { competition as c } from './config'

export const bestInput = (raw: string) => numberInput(raw, { max: c.topScore })
export const cutoffInput = (raw: string) => numberInput(raw, { max: c.topScore, exclusiveMax: true })
export const countInput = (raw: string) => numberInput(raw, { integer: true })
export const notebookInput = (raw: string) => numberInput(raw, { max: c.notebookMax })
export const vivaInput = (raw: string) => numberInput(raw, { max: c.vivaMax })
export const targetInput = (raw: string) => numberInput(raw, { max: c.leaderboardMax })
export const penaltyInput = (raw: string) => numberInput(raw)
