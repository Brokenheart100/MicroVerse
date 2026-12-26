import type { CodeSample } from '../types'
import { commandSample } from './command'
import { validationSample } from './validation'
import { querySample } from './query'
import { projectionSample } from './projection'

// Order here is the visible tab order on /cqrs.
export const cqrsSamples: CodeSample[] = [
  commandSample,
  validationSample,
  querySample,
  projectionSample,
]

export { commandSample, projectionSample, querySample, validationSample }
