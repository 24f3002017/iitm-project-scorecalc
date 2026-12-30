import { defineTheme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'

const blue: [string, string] = ['#174a85', '#8abaff']
export const teal: [string, string] = ['#006760', '#68d2c4']
export const tealInk: [string, string] = ['#ffffff', '#102a29']

export const scoreTheme = defineTheme({
  name: 'iitm-score',
  extends: neutralTheme,
  tokens: {
    '--color-accent': blue,
    '--color-text-accent': blue,
    '--color-icon-accent': blue,
    '--color-on-accent': ['#ffffff', '#101d30'],
    '--color-accent-muted': ['#e2edfa', '#223a57'],
    '--color-background-body': 'var(--color-background-surface)',
    '--color-background-surface': ['#fbfcfe', '#182333'],
    '--color-background-card': ['#ffffff', '#182333'],
    '--color-background-muted': ['#eaf1fb', '#1c2b40'],
    '--color-text-primary': ['#162945', '#ecf2fc'],
    '--color-text-secondary': ['#445671', '#b2c0d2'],
    '--color-border': ['#d6e0ee', '#33435a'],
    '--color-border-control': ['#899ab1', '#778ba6'],
    '--focus-outline-color': blue,
    '--color-success': ['#216745', '#91d6ad'],
    '--color-on-success': ['#ffffff', '#132d20'],
    '--color-warning': ['#f2cd76', '#edbf66'],
    '--color-on-warning': ['#442800', '#332300'],
    '--color-error': ['#a9243b', '#ffa2ab'],
    '--color-on-error': ['#ffffff', '#3a171e'],
    '--color-text-success': ['#216745', '#91d6ad'],
    '--color-text-warning': ['#79500a', '#edbf66'],
    '--color-text-error': ['#a9243b', '#ffa2ab'],
  },
  localTokens: {
    '--score-teal': teal,
    '--score-on-teal': tealInk,
    '--score-nav-surface': ['#e7eef9', '#18283d'],
  },
  components: {
    'top-nav': { base: { backgroundColor: 'var(--score-nav-surface)' } },
    'top-nav-item': {
      selected: { backgroundColor: 'var(--color-accent-muted)', color: 'var(--color-text-accent)' },
    },
  },
})
