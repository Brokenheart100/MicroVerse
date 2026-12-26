import type { DipTab } from './types'
import { architectureTestSample, compositionRootSample, portSample } from './samples'

export const dipTabs: DipTab[] = [
  {
    id: 'ports',
    label: '端口与适配器',
    en: 'Ports & Adapters',
    file: 'Ordering.Domain / Orders / IOrderRepository.cs + Ordering.Infrastructure / Persistence / EfOrderRepository.cs',
    code: portSample,
    note: '接口属于内层，实现属于外层。领域甚至不知道 EF Core 存在。',
  },
  {
    id: 'composition',
    label: '组合根',
    en: 'Composition Root',
    file: 'Ordering.Api / Program.cs',
    code: compositionRootSample,
    note: 'Program.cs 是唯一同时看见抽象与实现的地方，也是依赖注入真正的意义所在。',
  },
  {
    id: 'tests',
    label: '架构测试',
    en: 'Architecture Tests',
    file: 'tests / Nexus.Architecture.Tests / DependencyTests.cs',
    code: architectureTestSample,
    note: '把团队约定变成 CI 里的红灯：违反依赖方向，构建直接失败。',
  },
]
