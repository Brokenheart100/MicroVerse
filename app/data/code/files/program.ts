import { compositionRootSample } from '../../architecture'
import type { SourceFile } from '../types'

export const programSourceFile: SourceFile = {
  id: 'program',
  name: 'Program.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Api/Program.cs',
  project: 'Nexus.Ordering.Api',
  layer: 'api',
  summary: '组合根：唯一允许同时认识领域、应用与基础设施的地方。依赖方向在这里被“接起来”，而不是被反转。',
  tags: ['composition root', 'DI'],
  code: compositionRootSample,
}
