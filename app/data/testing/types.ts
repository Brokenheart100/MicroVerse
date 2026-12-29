export type TestingLayerId = 'domain' | 'application' | 'architecture' | 'integration'

export type WorkflowStageId = 'domain' | 'application' | 'architecture' | 'integration' | 'gate'

export type WorkflowScenarioValue = 'clean' | 'invariant' | 'handler' | 'boundary' | 'transaction'

export interface FeedbackLoop {
  id: 'inner' | 'middle' | 'outer'
  index: string
  label: string
  en: string
  title: string
  detail: string
  cue: string
  color: string
}

export interface TestLayer {
  id: TestingLayerId
  index: string
  name: string
  en: string
  project: string
  tool: string
  question: string
  scope: string
  limit: string
  feedback: string
  command: string
  color: string
}

export interface WorkflowStage {
  id: WorkflowStageId
  index: string
  label: string
  en: string
  project: string
  command: string
  proves: string
  duration: string
  color: string
}

export interface WorkflowScenario {
  value: WorkflowScenarioValue
  label: string
  regression: string
  failAt: WorkflowStageId | null
  failingTest?: string
  expected?: string
  actual?: string
  file?: string
  rationale: string
}

export interface TestAnatomyStep {
  index: string
  label: string
  en: string
  title: string
  detail: string
}

export interface TestingSample {
  id: 'domain' | 'application' | 'architecture' | 'fixture' | 'integration'
  label: string
  en: string
  name: string
  file: string
  layerLabel: string
  note: string
  command: string
  code: string
}

export interface LocalCommand {
  id: string
  phase: string
  command: string
  note: string
}

export interface CiGate {
  index: string
  title: string
  en: string
  detail: string
}

export interface TestingPitfall {
  title: string
  symptom: string
  fix: string
}
