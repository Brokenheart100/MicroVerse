import { describe, expect, it } from 'vitest'
import { changeScenarios, disciplineBoundaries, pitfalls, practiceStages, principleChain, principles } from '../../app/data/solid'
import { siteNav } from '../../app/data/nav'

describe('SOLID chapter data', () => {
  it('covers the five principles in S.O.L.I.D. order with complete teaching fields', () => {
    expect(principles.map((p) => p.id)).toEqual(['srp', 'ocp', 'lsp', 'isp', 'dip'])
    expect(principles.map((p) => p.letter)).toEqual(['S', 'O', 'L', 'I', 'D'])
    expect(principles.map((p) => p.index)).toEqual(['01', '02', '03', '04', '05'])
    for (const p of principles) {
      expect(p.name.length, p.id).toBeGreaterThan(3)
      expect(p.en.length, p.id).toBeGreaterThan(3)
      expect(p.color, p.id).toMatch(/^var\(--nx-[a-z]+\)$/)
      expect(p.tagline.length, p.id).toBeGreaterThan(10)
      expect(p.question.length, p.id).toBeGreaterThan(10)
      expect(p.smell.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.refactor.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.ordering.length, p.id).toBeGreaterThan(10)
      expect(p.takeaway.length, p.id).toBeGreaterThan(8)
      expect(p.code.length, p.id).toBeGreaterThan(120)
      expect(p.filename, p.id).toContain('.cs')
      // C# teaching slices use English comments only so the EN page stays free of Chinese.
      expect(p.code, p.id).not.toMatch(/[\u4e00-\u9fff]/)
      // Canonical vocabulary only: no retired mediator concepts or Pending status.
      expect(p.code, p.id).not.toMatch(/ISender|IMediator|IPipelineBehavior|MediatR|OrderStatus\.Pending/)
      expect(p.code, p.id).not.toMatch(/Thread\.Sleep|Task\.Delay/)
    }
  })

  it('links principles into one chain and shows four change scenarios with valid chapter links', () => {
    expect(principleChain.map((link) => link.id)).toEqual(['srp', 'ocp', 'lsp', 'isp', 'dip'])
    expect(practiceStages.length).toBe(5)
    expect(disciplineBoundaries.map((item) => item.id)).toEqual(['solid', 'clean-architecture', 'ddd'])
    for (const boundary of disciplineBoundaries) {
      expect(boundary.owns.length, boundary.id).toBeGreaterThan(10)
      expect(boundary.asks.length, boundary.id).toBeGreaterThan(10)
      expect(boundary.caution.length, boundary.id).toBeGreaterThan(10)
    }

    expect(changeScenarios.map((scenario) => scenario.id)).toEqual(['payment', 'promotion', 'database', 'read-query'])
    const routes = new Set(siteNav.map((item) => item.to))
    for (const scenario of changeScenarios) {
      expect(scenario.label.length, scenario.id).toBeGreaterThan(2)
      expect(scenario.request.length, scenario.id).toBeGreaterThan(8)
      expect(scenario.summary.length, scenario.id).toBeGreaterThan(10)
      expect(scenario.steps.length, scenario.id).toBeGreaterThanOrEqual(2)
      expect(scenario.landing.length, scenario.id).toBeGreaterThan(8)
      expect(scenario.boundary.length, scenario.id).toBeGreaterThan(10)
      expect(scenario.color, scenario.id).toMatch(/^var\(--nx-[a-z]+\)$/)
      for (const step of scenario.steps) {
        expect(step.principleId, scenario.id).toMatch(/^(srp|ocp|lsp|isp|dip)$/)
        expect(step.title.length, scenario.id).toBeGreaterThan(4)
        expect(step.detail.length, scenario.id).toBeGreaterThan(10)
      }
    }

    expect(pitfalls.length).toBeGreaterThanOrEqual(6)
    for (const pitfall of pitfalls) {
      expect(pitfall.title.length, pitfall.id).toBeGreaterThan(4)
      expect(pitfall.misreading.length, pitfall.id).toBeGreaterThan(8)
      expect(pitfall.symptom.length, pitfall.id).toBeGreaterThan(10)
      expect(pitfall.prescription.length, pitfall.id).toBeGreaterThan(10)
      expect(routes.has(pitfall.link.to), pitfall.link.to).toBe(true)
      expect(pitfall.link.label.length, pitfall.id).toBeGreaterThan(2)
    }
  })
})
