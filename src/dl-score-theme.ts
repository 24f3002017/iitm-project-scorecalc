import { defineTheme } from '@astryxdesign/core/theme'
import { scoreTheme, teal, tealInk } from './score-theme'

export const dlScoreTheme = defineTheme({
  name: 'iitm-score-dl',
  extends: scoreTheme,
  tokens: {
    '--color-accent': teal,
    '--color-text-accent': teal,
    '--color-icon-accent': teal,
    '--color-on-accent': tealInk,
    '--color-accent-muted': ['#e0f2ef', '#203d40'],
    '--color-background-muted': ['#e7f4f1', '#1c3338'],
    '--focus-outline-color': teal,
  },
})
