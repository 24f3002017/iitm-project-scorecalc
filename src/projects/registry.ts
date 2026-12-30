export type ProjectId = 'mlp' | 'dl-genai'

export interface ProjectDefinition {
  id: ProjectId
  path: `/${ProjectId}`
  name: string
  fullName: string
  shortDescription: string
  storageKey: string
}

export const projects: readonly ProjectDefinition[] = [
  {
    id: 'mlp',
    path: '/mlp',
    name: 'MLP Project',
    fullName: 'Machine Learning Practice',
    shortDescription: 'Use Kaggle performance, notebook marks, viva, milestones, and bonus marks to estimate your score. Find the viva marks you need for your target grade.',
    storageKey: 'mlp-scorecalc-inputs-v1',
  },
  {
    id: 'dl-genai',
    path: '/dl-genai',
    name: 'DL & GenAI Project',
    fullName: 'Deep Learning & Generative AI',
    shortDescription: 'Calculate your project score from Kaggle performance, code quality, report evaluation, viva, milestones, and the deployment bonus.',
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
