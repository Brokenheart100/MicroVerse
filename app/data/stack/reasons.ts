import type { StackReason } from './types'

// 5.1 为什么是这套运行时：四个约束，而不是熟悉度。
export const reasons: StackReason[] = [
  {
    title: '性能是可预测的',
    detail: 'Span<T> / Memory<T> 减少分配，Native AOT 缩短冷启动；gRPC 走 HTTP/2 多路复用。没有魔法，只有可测量的取舍。',
    metric: 'AOT · SIMD · HTTP/2',
  },
  {
    title: '类型系统能承载领域',
    detail: 'record、nullable、模式匹配、强类型 ID。让“非法状态不可表达”，而不是靠 code review 记住规则。',
    metric: 'C# 14 · nullable',
  },
  {
    title: '一套工具链走到底',
    detail: 'dotnet build / test / format / publish；Web、Worker、CLI、测试共用 BCL 与包管理。',
    metric: 'SDK · MSBuild',
  },
  {
    title: '云原生是内建的',
    detail: '健康检查、配置、DI、限流、OpenTelemetry、Aspire 编排都是官方组件，不需要胶水层。',
    metric: 'Aspire · OTel',
  },
]
