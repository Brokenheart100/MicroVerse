// Shared shapes for the distributed chapter: topology, saga, resilience, tracing and samples.

export type NodeKind = 'gateway' | 'core' | 'service' | 'worker'

export interface ServiceNode {
  id: string
  name: string
  cn: string
  x: number
  y: number
  w: number
  h: number
  kind: NodeKind
  color: string
  role: string
  port: number
  owns: string
  listens: string
  publishes: string
  failure: string
}

export interface ServiceEdge {
  from: string
  to: string
  label: string
  kind: 'sync' | 'async'
}

export interface SagaStep {
  id: string
  service: string
  action: string
  forward: string
  compensation: string
  color: string
}

export interface DecisionRule {
  title: string
  choice: string
  detail: string
  tone: string
}

export interface SagaNote {
  title: string
  detail: string
}

export interface Policy {
  title: string
  metric: string
  detail: string
}

export interface TraceSpan {
  id: string
  name: string
  service: string
  start: number
  duration: number
  depth: number
  color: string
}

export interface TraceNote {
  label: string
  lead: string
  code?: string
  tail?: string
}

export interface DistSample {
  id: string
  label: string
  file: string
  note: string
  code: string
}
