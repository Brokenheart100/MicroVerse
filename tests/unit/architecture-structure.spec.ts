import { describe, expect, it } from 'vitest'
import { architectureStructure, structureLayers, structurePath, type StructureLayer } from '../../app/data/architecture-structure'
import { solutionTree } from '../../app/data/architecture/solution'
import { sourceFiles } from '../../app/data/code'

function pathOf(id: string) {
  const index = architectureStructure.findIndex((node) => node.id === id)
  expect(index, 'node ' + id + ' should exist').toBeGreaterThanOrEqual(0)
  return structurePath(architectureStructure, index)
}

describe('Clean Architecture file blueprint', () => {
  it('is a well-formed, deep tree', () => {
    expect(architectureStructure.length).toBeGreaterThanOrEqual(85)
    expect(new Set(architectureStructure.map((node) => node.id)).size).toBe(architectureStructure.length)
    expect(architectureStructure[0]!.depth).toBe(0)
    for (let i = 1; i < architectureStructure.length; i++) {
      const previous = architectureStructure[i - 1]!
      const current = architectureStructure[i]!
      expect(current.depth).toBeGreaterThanOrEqual(0)
      expect(current.depth).toBeLessThanOrEqual(previous.depth + 1)
    }
    for (const node of architectureStructure) {
      expect(structureLayers[node.layer]).toBeTruthy()
      expect(node.role || node.note, 'node ' + node.id + ' needs a role or note').toBeTruthy()
    }
  })

  it('keeps the 10 production projects and 4 test projects in sync with the solution overview', () => {
    const projects = architectureStructure.filter((node) => node.kind === 'project')
    const tests = architectureStructure.filter((node) => node.kind === 'test')
    expect(projects).toHaveLength(10)
    expect(tests).toHaveLength(4)
    expect(solutionTree.filter((row) => row.kind === 'project')).toHaveLength(projects.length)
    expect(solutionTree.filter((row) => row.kind === 'test')).toHaveLength(tests.length)
    for (const row of solutionTree) {
      if (row.kind === 'meta') continue
      expect(
        architectureStructure.some((node) => node.name === row.name && node.depth === row.depth && node.kind === row.kind),
        `${row.name} must come from the detailed blueprint`,
      ).toBe(true)
    }
    const layers = new Set(architectureStructure.map((node) => node.layer))
    const expected: StructureLayer[] = ['platform', 'shared', 'domain', 'application', 'infrastructure', 'presentation', 'tests']
    for (const layer of expected) expect(layers.has(layer)).toBe(true)
  })

  it('reconstructs full paths from the depth column and matches every file in the code browser', () => {
    expect(pathOf('ord-order')).toBe('src/Services/Ordering/Nexus.Ordering.Domain/Orders/Order.cs')
    expect(pathOf('ord-program')).toBe('src/Services/Ordering/Nexus.Ordering.Api/Program.cs')
    expect(pathOf('tests-arch-deps')).toBe('tests/Nexus.Architecture.Tests/DependencyTests.cs')

    const treePaths = new Set(architectureStructure.map((_, index) => structurePath(architectureStructure, index)))
    for (const file of sourceFiles) {
      expect(treePaths.has(file.path), file.name + ' (' + file.path + ') should exist in the blueprint').toBe(true)
    }
  })

  it('marks the dependency rule on the innermost layer', () => {
    const domain = architectureStructure.find((node) => node.id === 'ord-domain')!
    expect(domain.layer).toBe('domain')
    expect(domain.rules?.join(' ')).toContain('零基础设施依赖')
    expect(pathOf('ord-domain')).toBe('src/Services/Ordering/Nexus.Ordering.Domain')
  })
})
