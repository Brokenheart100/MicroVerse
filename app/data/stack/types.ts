// Shared shapes for the stack chapter: categories, item catalog, version baseline and rejected options.

export type StackCategory =
  | 'runtime'
  | 'api'
  | 'data'
  | 'messaging'
  | 'observability'
  | 'testing'
  | 'devops'
  | 'security'

export interface CategoryMeta {
  id: StackCategory
  label: string
  en: string
  color: string
}

export interface StackItem {
  name: string
  category: StackCategory
  version: string
  role: string
  why: string
  tag?: string
}

export interface StackReason {
  title: string
  detail: string
  metric: string
}

export interface VersionRow {
  component: string
  package: string
  version: string
  channel: string
  note: string
}

export interface Rejected {
  name: string
  reason: string
  instead: string
}
