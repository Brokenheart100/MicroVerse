import type { TraceNote, TraceSpan } from './types'

export const traceTotal = 142

export const traceSpans: TraceSpan[] = [
  { id: 'gateway', name: 'POST /api/orders', service: 'gateway', start: 0, duration: 142, depth: 0, color: 'var(--nx-amber)' },
  { id: 'ordering', name: 'PlaceOrderCommand', service: 'ordering-api', start: 4, duration: 126, depth: 1, color: 'var(--nx-violet)' },
  { id: 'auth', name: 'JWT validation (JWKS cache)', service: 'ordering-api', start: 8, duration: 9, depth: 2, color: 'var(--nx-ion)' },
  { id: 'inventory', name: 'gRPC ReserveStock', service: 'inventory', start: 22, duration: 41, depth: 2, color: 'var(--nx-blue)' },
  { id: 'domain', name: 'Order.Place()', service: 'ordering-api', start: 66, duration: 4, depth: 2, color: 'var(--nx-lime)' },
  { id: 'db', name: 'SaveChanges + Outbox', service: 'ordering-db', start: 70, duration: 26, depth: 2, color: 'var(--nx-cyan)' },
  { id: 'publish', name: 'Outbox enqueue', service: 'ordering-api', start: 98, duration: 5, depth: 2, color: 'var(--nx-cyan)' },
  { id: 'serialize', name: 'Serialize 201', service: 'ordering-api', start: 106, duration: 18, depth: 2, color: 'var(--nx-fuchsia)' },
]

// 4.5 三条可观测性纪律：透传、关联、按 SLO 告警。
export const observabilityNotes: TraceNote[] = [
  {
    label: 'propagate',
    lead: 'W3C ',
    code: 'traceparent',
    tail: ' 由网关注入，HTTP 与消息头全程透传。',
  },
  {
    label: 'correlate',
    lead: 'OrderId、SagaId、CorrelationId 写入日志作用域；跨服务按 ID 聚合，而不是 grep 时间戳。',
  },
  {
    label: 'alert',
    lead: '告警看 SLO：下单成功率、P95 延迟、Outbox 积压、Saga 停滞时长。不要给每个异常都配告警。',
  },
]
