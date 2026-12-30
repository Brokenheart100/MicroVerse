const uiStack: Record<string, string> = {
  // Page: /stack
  '技术栈 · 选型即约束': 'Tech Stack · Every Choice Is a Constraint',
  'Aurora Commerce 的 .NET 技术栈：运行时、接口、数据、消息、可观测性、测试与交付的完整取舍。':
    'The Aurora Commerce .NET stack: a complete account of trade-offs across runtime, APIs, data, messaging, observability, testing, and delivery.',
  '选型即约束': 'Every choice is a constraint',
  '技术栈不是品牌墙。每一个包都带来能力，也带来升级、漏洞与团队学习成本。这一页记录我们选了什么，以及拒绝了什么。':
    'A tech stack is not a wall of logos. Every package brings capability, but also upgrade, vulnerability, and team learning costs. This page records what we chose — and what we rejected.',
  '30 个选型': '30 selections',
  '12 条版本基线': '12 version baselines',
  '8 个类别': '8 categories',

  // StackCatalog
  '全部': 'All',
  '按分类筛选技术选型': 'Filter stack items by category',

  // StackReasons
  '为什么是这套运行时': 'Why this runtime',
  '不是因为熟悉，而是它同时满足四个约束：性能、领域表达、工具一致性、云原生交付。':
    'Not out of familiarity, but because it satisfies four constraints at once: performance, domain expression, tooling consistency, and cloud-native delivery.',

  // StackVersions
  '把版本写进仓库': 'Write versions into the repository',
  '示例基线；真实项目由 Directory.Packages.props 统一管理，升级时一次改版本、全仓验证。':
    'An illustrative baseline; real projects centralize versions in Directory.Packages.props, so an upgrade bumps versions in one place and validates the whole repository.',
  '组件': 'Component',
  '包': 'Package',
  '版本': 'Version',
  '渠道': 'Channel',
  '备注': 'Notes',

  // StackRejected
  '我们拒绝了什么': 'What we rejected',
  '技术选型的另一半是“不选”。这些方案不是不好，而是在这个约束下收益覆盖不了成本。':
    'The other half of choosing a stack is choosing not to. These options are not bad; under these constraints, their payoff simply does not cover their cost.',

  // StackRules
  '十条不可协商的规则': 'Ten non-negotiable rules',
  '前五条保护边界，后五条保护运行时。第 1 条与第 10 条由 NetArchTest 在 CI 中强制执行。':
    'The first five guard boundaries; the last five guard the runtime. Rules 1 and 10 are enforced in CI by NetArchTest.',
}

export default uiStack
