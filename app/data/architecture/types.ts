export interface Layer {
  id: string
  index: string
  name: string
  en: string
  role: string
  summary: string
  color: string
  responsibilities: string[]
  allows: string[]
  forbids: string[]
  artifacts: string[]
  metric: string
}

export interface DependencyRule {
  from: string
  allowed: string[]
  forbidden: string
  note: string
}

export interface TreeRow {
  name: string
  depth: number
  kind: 'solution' | 'dir' | 'project' | 'test' | 'file' | 'meta'
  note?: string
}

export interface Adr {
  id: string
  title: string
  decision: string
  why: string
  cost: string
}

export interface AntiPattern {
  title: string
  symptom: string
  fix: string
}

export interface DipTab {
  id: string
  label: string
  en: string
  file: string
  code: string
  note: string
}
