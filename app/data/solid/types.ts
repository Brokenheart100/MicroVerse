export type PrincipleId = 'srp' | 'ocp' | 'lsp' | 'isp' | 'dip'

export type ChapterRoute = '/architecture' | '/ddd' | '/cqrs' | '/testing' | '/stack'

export interface PrincipleSnippet {
  /** File label rendered in the CodeBlock header. */
  filename: string
  /** Self-contained C# teaching slice; English comments only so the EN page stays clean. */
  code: string
}

export interface Principle extends PrincipleSnippet {
  id: PrincipleId
  /** Single-letter mnemonic shown on the selector card. */
  letter: 'S' | 'O' | 'L' | 'I' | 'D'
  /** Display order inside the chapter, "01".."05". */
  index: string
  name: string
  en: string
  /** Theme-aware CSS variable, e.g. var(--nx-violet). */
  color: string
  /** One-sentence definition. */
  tagline: string
  /** Self-check question a reviewer can ask in a pull request. */
  question: string
  /** Observable symptoms of a violation (three per principle keeps the panel stable). */
  smell: string[]
  /** Refactoring moves, shortest path first (two per principle). */
  refactor: string[]
  /** Where the principle lands in the Aurora Ordering flow. */
  ordering: string
  /** One line to remember. */
  takeaway: string
}

/** One link of the SRP -> OCP -> LSP/ISP -> DIP chain shown under the explorer. */
export interface PrincipleChainLink {
  id: PrincipleId
  letter: string
  color: string
  /** Short verb phrase naming what this link contributes, e.g. "划清变化边界". */
  role: string
  note: string
}

export interface PracticeStage {
  id: PrincipleId
  index: string
  letter: string
  color: string
  icon: string
  /** Plain-language role of this relay in the checkout flow. */
  title: string
  /** "SRP · 单一职责" style label. */
  principle: string
  detail: string
  /** "Where it hurts without it". */
  pain: string
  /** Code artifacts in the Ordering slice that carry this principle. */
  anchors: string[]
}

export type ChangeScenarioId = 'payment' | 'promotion' | 'database' | 'read-query'

/** "change" = a file you add or edit; "guard" = an existing contract that stays intact. */
export type ScenarioStepMode = 'change' | 'guard'

export interface ScenarioStep {
  principleId: PrincipleId
  mode: ScenarioStepMode
  title: string
  detail: string
  /** File or type this step lands on, or the contract that protects it. */
  artifact: string
}

export interface ChangeScenario {
  id: ChangeScenarioId
  label: string
  en: string
  icon: string
  color: string
  /** The request in product language. */
  request: string
  summary: string
  steps: ScenarioStep[]
  /** Files and types the change actually touches. */
  landing: string
  /** Existing artifacts that stay untouched because the boundaries hold. */
  untouched: string[]
  /** Where SOLID stops and other disciplines take over. */
  boundary: string
}

export interface DisciplineBoundary {
  id: 'solid' | 'clean-architecture' | 'ddd'
  label: string
  en: string
  icon: string
  color: string
  owns: string
  asks: string
  caution: string
}

export interface PitfallLink {
  label: string
  to: ChapterRoute
}

export interface Pitfall {
  id: string
  index: string
  icon: string
  title: string
  /** The common misreading that causes the pitfall. */
  misreading: string
  symptom: string
  prescription: string
  link: PitfallLink
}
