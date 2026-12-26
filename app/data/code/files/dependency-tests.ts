import { architectureTestSample } from '../../architecture'
import type { SourceFile } from '../types'

export const dependencyTestsSourceFile: SourceFile = {
  id: 'architecture-tests',
  name: 'DependencyTests.cs',
  path: 'tests/Nexus.Architecture.Tests/DependencyTests.cs',
  project: 'Nexus.Architecture.Tests',
  layer: 'tests',
  summary: '架构约束进 CI。任何一次“先引个包再说”的提交，都会在这里变成红灯。',
  tags: ['NetArchTest', 'architecture fitness'],
  code: architectureTestSample,
}
