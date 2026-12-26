import type { DependencyRule } from './types'

export const dependencyRules: DependencyRule[] = [
  {
    from: 'Domain',
    allowed: ['BCL', 'BuildingBlocks.Domain'],
    forbidden: '任何框架、ORM、HTTP、消息库',
    note: '领域模型可以被单元测试直接实例化，不需要数据库或容器。',
  },
  {
    from: 'Application',
    allowed: ['Domain', 'BuildingBlocks.Application', '日志/校验抽象'],
    forbidden: 'Infrastructure、EF Core、ASP.NET Core、消息 SDK',
    note: '用例只面向端口编程，换掉数据库不应该修改任何 Handler。',
  },
  {
    from: 'Infrastructure',
    allowed: ['Application', 'Domain', '所有技术 SDK'],
    forbidden: '（没有编译期禁止，但有职责禁止）业务规则',
    note: '适配器可以引用一切技术栈，但只能做翻译，不能做决策。',
  },
  {
    from: 'Presentation',
    allowed: ['Application', 'Infrastructure（组合根）'],
    forbidden: '端点内直接查询数据库、承载领域规则',
    note: 'Program.cs 是唯一允许同时看见抽象与实现的文件。',
  },
]
