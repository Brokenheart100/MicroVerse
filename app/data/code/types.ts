export type CodeLayer = 'domain' | 'application' | 'infrastructure' | 'api' | 'tests'

export interface LayerMeta {
  id: CodeLayer
  label: string
  en: string
  color: string
}

export interface SourceFile {
  id: string
  name: string
  path: string
  project: string
  layer: CodeLayer
  summary: string
  tags: string[]
  code: string
}
