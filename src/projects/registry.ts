export type ProjectId = 'mlp' | 'dl-genai'

export interface ProjectDefinition {
  id: ProjectId
  path: `/${ProjectId}`
  name: string
  fullName: string
  shortDescription: string
  term: string
  details: readonly string[]
  storageKey: string
}

export const projects: readonly ProjectDefinition[] = [
  {
    id: 'mlp',
    path: '/mlp',
    name: 'MLP Project',
    fullName: 'Machine Learning Practice Project',
    shortDescription: 'Convert Kaggle leaderboard performance, submissions, milestones, notebook, viva, and bonus into project marks and a grade.',
    term: '2026T3',
    details: ['Max 105 with bonus', 'S–E grades', 'Passing checklist', 'Viva target planner'],
    storageKey: 'mlp-scorecalc-inputs-v1',
  },
  {
    id: 'dl-genai',
    path: '/dl-genai',
    name: 'DL & GenAI Project',
    fullName: 'Deep Learning & Generative AI Project',
    shortDescription: 'Combine Kaggle performance, code quality, report marks, viva, milestones, and deployment bonus into a capped final score.',
    term: 'T3 2026',
    details: ['Final capped at 100', 'Report 10 marks, submission 5 marks', 'Viva Policy checks', 'Passing tracked separately'],
    storageKey: 'iitm-project-calculator-dl-genai-inputs-v1',
  },
] as const

export function projectForPath(pathname: string) {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return projects.find((project) => project.path === normalized) ?? null
}

export function projectById(id: ProjectId) {
  return projects.find((project) => project.id === id)!
}
