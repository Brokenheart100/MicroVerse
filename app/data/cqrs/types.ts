// Shared shapes for the CQRS chapter: flow, pipeline, samples and consistency.

export interface FlowStep {
  id: string
  label: string
  en: string
  detail: string
  color: string
}

export interface PipelineStage {
  id: string
  label: string
  en: string
  detail: string
}

export interface WolverineMiddleware {
  name: string
  order: string
  scope: string
  note: string
}

export interface CodeSample {
  id: string
  label: string
  file: string
  note: string
  code: string
}

export interface ConsistencyRow {
  action: string
  write: string
  read: string
  lag: string
}

export interface RebuildStep {
  step: string
  title: string
  detail: string
}

export interface WhenNotItem {
  title: string
  detail: string
}
