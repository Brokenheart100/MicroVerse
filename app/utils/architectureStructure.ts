// Pure tree helpers and icon/label maps for ArchitectureStructure.vue.
import type { StructureNode } from '~/data/architecture-structure'

export const indentClasses = ['ps-[10px]!', 'ps-[24px]!', 'ps-[38px]!', 'ps-[52px]!', 'ps-[66px]!', 'ps-[80px]!', 'ps-[94px]!', 'ps-[108px]!']

export type StructureTreeItem = {
  id: string
  node: StructureNode
  class: string
  children?: StructureTreeItem[]
}

export function buildStructureTree(nodes: StructureNode[]) {
  const roots: StructureTreeItem[] = []
  const stack: StructureTreeItem[] = []
  for (const node of nodes) {
    const item: StructureTreeItem = {
      id: node.id,
      node,
      class: indentClasses[node.depth] ?? indentClasses[indentClasses.length - 1]!,
    }
    const parent = node.depth > 0 ? stack[node.depth - 1] : undefined
    if (parent) (parent.children ??= []).push(item)
    else roots.push(item)
    stack[node.depth] = item
    stack.length = node.depth + 1
  }
  return roots
}

export const kindIcon: Record<StructureNode['kind'], string> = {
  solution: 'i-lucide-boxes',
  dir: 'i-lucide-folder',
  project: 'i-lucide-package',
  file: 'i-lucide-file-code',
  config: 'i-lucide-settings-2',
  test: 'i-lucide-flask-conical',
  meta: 'i-lucide-layers',
}

export const kindLabel: Record<StructureNode['kind'], string> = {
  solution: 'Solution',
  dir: 'Directory',
  project: 'Project',
  file: 'File',
  config: 'Config',
  test: 'Test project',
  meta: 'Meta',
}
