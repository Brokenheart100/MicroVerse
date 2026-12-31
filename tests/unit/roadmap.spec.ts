import { describe, expect, it } from 'vitest'
import { bridges, notes, source, sourceLinks, stages, topics } from '../../app/data/roadmap'
import { siteNav } from '../../app/data/nav'

describe('roadmap chapter data', () => {
  it('keeps eight stages in order with complete teaching fields', () => {
    expect(stages.map((stage) => stage.id)).toEqual([
      'foundation',
      'framework',
      'principles',
      'data',
      'capabilities',
      'quality',
      'operations',
      'ecosystem',
    ])
    expect(stages.map((stage) => stage.index)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08'])
    for (const stage of stages) {
      expect(stage.name.length, stage.id).toBeGreaterThan(1)
      expect(stage.en.length, stage.id).toBeGreaterThan(2)
      expect(stage.icon, stage.id).toMatch(/^i-lucide-[a-z0-9-]+$/)
      expect(stage.color, stage.id).toMatch(/^var\(--nx-[a-z]+\)$/)
      expect(stage.tagline.length, stage.id).toBeGreaterThan(6)
      expect(stage.outcome.length, stage.id).toBeGreaterThan(10)
    }
    expect(new Set(stages.map((stage) => stage.color)).size).toBe(stages.length)
  })

  it('keeps the 21 roadmap topics in source order and assigns each to a stage', () => {
    expect(topics).toHaveLength(21)
    expect(topics.map((topic) => topic.index)).toEqual(
      Array.from({ length: 21 }, (_, i) => String(i + 1).padStart(2, '0')),
    )
    expect(new Set(topics.map((topic) => topic.id)).size).toBe(21)
    for (const topic of topics) {
      expect(stages.some((stage) => stage.id === topic.stage), topic.id).toBe(true)
      expect(topic.name.length, topic.id).toBeGreaterThan(1)
      expect(topic.en.length, topic.id).toBeGreaterThanOrEqual(2)
      expect(topic.icon, topic.id).toMatch(/^i-lucide-[a-z0-9-]+$/)
      expect(topic.summary.length, topic.id).toBeGreaterThan(20)
      expect(topic.items.length, topic.id).toBeGreaterThanOrEqual(3)
      expect(topic.items.some((item) => item.core), topic.id).toBe(true)
      for (const item of topic.items) {
        expect(item.name.length, topic.id).toBeGreaterThan(0)
        expect(item.note.length, topic.id).toBeGreaterThan(2)
      }
      // Keep the site's stance: retired mediator concepts never come back through the roadmap.
      expect(JSON.stringify(topic), topic.id).not.toMatch(/IMediator|IPipelineBehavior|MediatR/)
    }
    for (const stage of stages) {
      expect(topics.some((topic) => topic.stage === stage.id), stage.id).toBe(true)
    }
  })

  it('maps roadmap themes onto existing chapters and documents usage and source', () => {
    expect(bridges).toHaveLength(8)
    const routes = new Set(siteNav.map((item) => item.to))
    for (const bridge of bridges) {
      expect(routes.has(bridge.to), bridge.to).toBe(true)
      expect(bridge.icon, bridge.id).toMatch(/^i-lucide-[a-z0-9-]+$/)
      expect(bridge.color, bridge.id).toMatch(/^var\(--nx-[a-z]+\)$/)
      expect(bridge.roadmap.length, bridge.id).toBeGreaterThan(6)
      expect(bridge.chapter.length, bridge.id).toBeGreaterThan(1)
      expect(bridge.covers.length, bridge.id).toBeGreaterThan(20)
    }
    expect(new Set(bridges.map((bridge) => bridge.to)).size).toBe(bridges.length)

    expect(notes).toHaveLength(4)
    expect(notes.map((note) => note.index)).toEqual(['01', '02', '03', '04'])
    for (const note of notes) {
      expect(note.title.length, note.id).toBeGreaterThan(4)
      expect(note.detail.length, note.id).toBeGreaterThan(20)
      expect(note.icon, note.id).toMatch(/^i-lucide-[a-z0-9-]+$/)
      expect(note.color, note.id).toMatch(/^var\(--nx-[a-z]+\)$/)
    }

    expect(source.repo).toContain('github.com/MoienTajik/AspNetCore-Developer-Roadmap')
    expect(source.license).toBe('CC BY-NC-SA 4.0')
    expect(source.note.length).toBeGreaterThan(20)
    expect(sourceLinks).toHaveLength(4)
    for (const link of sourceLinks) {
      expect(link.href, link.label).toMatch(/^https:\/\//)
      expect(link.label.length, link.href).toBeGreaterThan(2)
    }
  })
})
