import { leaderboardMax } from '../../lib/leaderboard'

export const dlConfig = {
  term: 'T3 2026',
  projectName: 'Deep Learning & Generative AI Project',
  kaggleMax: leaderboardMax,
  notebookMax: 5,
  projectReportMax: 10,
  reportSubmissionMax: 5,
  reportMax: 15,
  vivaMax: 40,
  milestoneMax: 10,
  bonusMax: 5,
  baseMax: 100,
  finalMax: 100,
  passingMinimum: 50,
  vivaMinimum: 20,
  vivaDiscretionFloor: 15,
  milestoneMinimum: 2,
  milestoneTotal: 5,
  registrationFormDeadline: 'October 20, 2026',
  reportFormDeadline: 'November 30, 2026',
  deploymentFormDeadline: 'November 30, 2026',
  deadlines: {
    januaryOrEarlier: { cutoff: 'October 30, 2026', viva: 'November 15, 2026' },
    mayOrSeptember: { cutoff: 'November 15, 2026', viva: 'November 30, 2026' },
  },
  reportGuidance: 'The report evaluation is out of 10. Submission earns 5 marks for Yes or 0 for No. An unanswered submission is pending.',
} as const
