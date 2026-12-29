import { describe, expect, it } from 'vitest'
import { contextPreview, heroStats, pillars, requestSteps } from '../../app/data/home'
import { dependencyRules, layers } from '../../app/data/architecture'
import { structureLayers } from '../../app/data/architecture-structure'
import { contexts, ubiquitousLanguage } from '../../app/data/ddd'
import { pipelineStages } from '../../app/data/cqrs'
import { sagaSteps, serviceNodes, traceSpans } from '../../app/data/distributed'
import { categories, stackItems } from '../../app/data/stack'
import { codeLayers, readingPath, sourceFiles } from '../../app/data/code'

describe('content invariants', () => {
  it('keeps the numbers that are repeated across pages in sync', () => {
    expect(contexts).toHaveLength(7)
    expect(contextPreview).toHaveLength(7)
    expect(layers).toHaveLength(4)
    expect(dependencyRules).toHaveLength(4)
    expect(sourceFiles).toHaveLength(20)
    expect(sourceFiles.filter((file) => file.layer === 'tests')).toHaveLength(5)
    expect(codeLayers).toHaveLength(5)
    expect(stackItems).toHaveLength(30)
    expect(categories).toHaveLength(8)
    expect(pipelineStages).toHaveLength(8)
    expect(sagaSteps).toHaveLength(5)
    expect(serviceNodes).toHaveLength(8)
    expect(traceSpans).toHaveLength(8)
    expect(pillars).toHaveLength(4)
    expect(requestSteps).toHaveLength(7)
    expect(heroStats.map((stat) => stat.value)).toEqual(expect.arrayContaining(['07', '04', '20']))
  })

  it('keeps source files unique and reading-path ids resolvable', () => {
    expect(new Set(sourceFiles.map((file) => file.id)).size).toBe(sourceFiles.length)
    for (const id of readingPath) {
      expect(sourceFiles.some((file) => file.id === id), id).toBe(true)
    }
    for (const file of sourceFiles) {
      expect(file.code.length).toBeGreaterThan(80)
      expect(file.path).toMatch(/^(src|tests)\//)
    }
  })

  it('derives layer colors from one palette across architecture, code browser and blueprint', () => {
    expect(codeLayers.slice(0, 4).map((layer) => layer.color)).toEqual(layers.map((layer) => layer.color))
    expect(codeLayers.map((layer) => layer.label)).toEqual(['领域层', '应用层', '基础设施层', '接口层', '测试'])
    for (const layer of layers) {
      const structureLayer = structureLayers[layer.id as 'domain' | 'application' | 'infrastructure' | 'presentation']
      expect(structureLayer.color, layer.id).toBe(layer.color)
    }
  })

  it('derives the home context preview from the bounded contexts', () => {
    expect(contextPreview).toEqual(
      contexts.map((context) => ({ name: context.name, role: context.shortRole, color: context.color })),
    )
  })

  it('keeps vocabulary and stack metadata complete', () => {
    expect(ubiquitousLanguage.length).toBeGreaterThanOrEqual(6)
    for (const item of stackItems) {
      expect(categories.some((category) => category.id === item.category)).toBe(true)
      expect(item.name.length).toBeGreaterThan(0)
    }
  })
})
