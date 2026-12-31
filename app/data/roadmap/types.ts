// Shared shapes for the roadmap chapter: learning stages, the 21 roadmap
// topics, the bridges into existing chapters, usage notes and the source record.

export type StageId =
  | 'foundation'
  | 'framework'
  | 'principles'
  | 'data'
  | 'capabilities'
  | 'quality'
  | 'operations'
  | 'ecosystem'

export interface RoadmapStage {
  id: StageId
  /** Display order inside the chapter, "01".."08". */
  index: string
  name: string
  en: string
  icon: string
  /** Theme-aware CSS variable, e.g. var(--nx-cyan). */
  color: string
  /** One-line theme of the stage. */
  tagline: string
  /** What a learner can do once the stage is done. */
  outcome: string
}

export interface RoadmapItem {
  /** Technology or concept name, kept in English where that is the common term. */
  name: string
  /** One-line note on what to learn or why it matters. */
  note: string
  /** true = learn first; omitted = good to know once the core is solid. */
  core?: boolean
}

export interface RoadmapTopic {
  id: string
  /** Position in the source roadmap, "01".."21". */
  index: string
  stage: StageId
  name: string
  en: string
  icon: string
  summary: string
  items: RoadmapItem[]
}

export interface RoadmapBridge {
  id: string
  icon: string
  color: string
  /** Roadmap themes this chapter answers. */
  roadmap: string
  /** Chapter name, e.g. "SOLID". */
  chapter: string
  /** Internal route; must exist in siteNav. */
  to: string
  /** What the chapter gives back. */
  covers: string
}

export interface RoadmapNote {
  id: string
  index: string
  icon: string
  color: string
  title: string
  detail: string
}

export interface RoadmapSourceLink {
  label: string
  href: string
  icon: string
}
