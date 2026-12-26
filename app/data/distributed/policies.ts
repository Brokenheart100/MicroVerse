import type { Policy } from './types'

export const policies: Policy[] = [
  {
    title: '超时',
    metric: '2s 单次调用 / 10s 端到端',
    detail: '没有超时的调用会耗尽线程与连接。超时必须小于上游超时，逐层递减。',
  },
  {
    title: '重试',
    metric: '3 次，200ms → 800ms + jitter',
    detail: '只重试幂等操作与瞬时错误；4xx 不重试，重试预算计入全局。',
  },
  {
    title: '熔断',
    metric: '30s 窗口，50% 失败率，断开 15s',
    detail: '让故障快速失败，给下游恢复时间；半开状态只放少量探测流量。',
  },
  {
    title: '舱壁',
    metric: '每依赖 ≤ 20 并发',
    detail: '一个慢依赖不能吃光所有线程。按依赖隔离连接池与并发配额。',
  },
  {
    title: '限流',
    metric: '租户 100 rps，突发 200',
    detail: '令牌桶在网关与服务双层执行；返回 429 + Retry-After，而不是排队到超时。',
  },
  {
    title: '降级',
    metric: '读缓存 60s / 写排队',
    detail: '读失败返回最近快照并标注 stale；写失败进入持久队列，前端显示“处理中”。',
  },
]
