// Shared domain-model shapes for the DDD chapter.

export interface BoundedContext {
  id: string
  name: string
  cn: string
  type: 'core' | 'supporting' | 'generic'
  x: number
  y: number
  role: string
  /** Short role shown on the home context preview; keeps the preview derived from contexts. */
  shortRole: string
  language: string
  integration: string
  owns: string[]
  color: string
}

export interface ContextEdge {
  from: string
  to: string
  label: string
  dashed: boolean
}

export interface LanguageRow {
  term: string
  en: string
  meaning: string
  code: string
  trap: string
}

export interface Tactic {
  name: string
  en: string
  when: string
  smell: string
  icon: 'box' | 'tag' | 'shield' | 'radio' | 'database' | 'compass'
  color: string
}

export interface AggregatePart {
  id: string
  name: string
  en: string
  kind: string
  file: string
  code: string
  points: string[]
}

export interface OrderState {
  id: string
  label: string
  en: string
  guard: string
  color: string
}

export interface OrderTransition {
  from: string
  to: string
  event: string
  type: 'forward' | 'cancel'
}

export interface AggregateInvariant {
  title: string
  detail: string
}

export interface Pitfall {
  title: string
  symptom: string
  fix: string
}
