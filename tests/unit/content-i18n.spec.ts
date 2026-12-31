import { describe, expect, it } from 'vitest'
import * as architecture from '../../app/data/architecture'
import * as architectureStructure from '../../app/data/architecture-structure'
import * as code from '../../app/data/code'
import * as cqrs from '../../app/data/cqrs'
import * as ddd from '../../app/data/ddd'
import * as distributed from '../../app/data/distributed'
import * as home from '../../app/data/home'
import * as stack from '../../app/data/stack'
import * as testing from '../../app/data/testing'
import * as solid from '../../app/data/solid'
import * as roadmap from '../../app/data/roadmap'
import { en } from '../../app/i18n/content/en'

const CJK = /[\u4e00-\u9fff]/

/** Collect every display string that renders through localize(); multiline code samples are excluded. */
function collect(value: unknown, out: Set<string>, seen = new WeakSet<object>()): void {
  if (typeof value === 'string') {
    if (CJK.test(value) && !value.includes('\n')) out.add(value)
    return
  }
  if (!value || typeof value !== 'object') return
  if (seen.has(value)) return
  seen.add(value)
  if (Array.isArray(value)) {
    for (const item of value) collect(item, out, seen)
    return
  }
  for (const item of Object.values(value as Record<string, unknown>)) collect(item, out, seen)
}

describe('English content catalog', () => {
  it('translates every non-code Chinese display string exported from app/data', () => {
    const strings = new Set<string>()
    for (const mod of [architecture, architectureStructure, code, cqrs, ddd, distributed, home, stack, testing, solid, roadmap]) {
      collect(mod, strings)
    }
    // Single-line snippets that are still C# code, not display copy.
    for (const value of [...strings]) {
      if (/^\s*(\/\/|\[|var |return |new |builder\.|public |private |await |throw )/.test(value)) strings.delete(value)
    }
    const missing = [...strings].filter((value) => !en[value])
    expect(missing, 'untranslated data strings').toEqual([])
  })

  it('keeps the catalog values free of untranslated Chinese', () => {
    const allowed = new Set(['中文', '简体中文'])
    const offenders = Object.entries(en)
      .filter(([, value]) => CJK.test(value) && !allowed.has(value))
      .map(([key, value]) => `${key} => ${value}`)
    expect(offenders).toEqual([])
  })
})
