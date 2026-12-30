const uiDistributed: Record<string, string> = {
  // Page: /distributed
  '分布式 · 边界、消息与失败': 'Distributed · Boundaries, Messages, and Failure',
  '服务拓扑、Saga 补偿、Outbox/Inbox、弹性策略与分布式追踪：让失败成为设计的一部分。':
    'Service topology, Saga compensation, Outbox/Inbox, resilience policies, and distributed tracing: making failure part of the design.',
  '分布式不是免费午餐': 'Distribution is not a free lunch',
  '把单体拆成服务，只是把方法调用换成了网络调用。延迟、分区、重复投递与部分失败，从此成为日常。这一章讲怎么与它们共处。':
    'Splitting a monolith into services only swaps method calls for network calls. Latency, partitions, duplicate delivery, and partial failure become everyday facts. This chapter is about living with them.',
  '8 个服务': '8 services',
  '同步读 / 异步写': 'Sync reads / async writes',
  '至少一次 + 幂等': 'At-least-once + idempotency',

  // DistributedTopology
  '先画边界，再画箭头': 'Draw the boundaries first, then the arrows',
  '箭头不是依赖装饰：每一条都代表一个会超时、会失败、需要被观测的远程调用。':
    'Arrows are not dependency decoration: each one is a remote call that can time out, fail, and must be observed.',
  '同步：简单，但耦合时间': 'Synchronous: simple, but coupled in time',
  '异步：解耦，但需要收敛': 'Asynchronous: decoupled, but needs convergence',
  '同步链路的可用性是乘法：99.9% × 99.9% × 99.9% ≈ 99.7%。每多一跳，预算就少一截。':
    'Availability along a synchronous chain is multiplicative: 99.9% × 99.9% × 99.9% ≈ 99.7%. Every extra hop shaves off more of the budget.',
  '异步不会消灭失败，只会把失败推迟。必须有重试、死信队列、幂等消费者与可观测的积压。':
    'Asynchrony does not eliminate failure; it only defers it. You still need retries, dead-letter queues, idempotent consumers, and observable backlog.',

  // DistributedDecision
  '同步还是异步？按这三个问题选': 'Sync or async? Three questions to decide',

  // DistributedSaga
  '没有分布式事务，只有补偿': 'No distributed transactions, only compensation',
  '每一步本地事务提交后，整个流程才完成了一半；另一半是：失败时如何把已经发生的事撤销。':
    'Each local transaction that commits completes only half the workflow; the other half is how to undo what already happened when something fails.',

  // DistributedOutbox
  '事务与消息，只能选一个真相': 'Transactions and messages: only one can be the source of truth',
  '数据库提交与消息发布无法原子完成。Outbox 把“要发的消息”写进同一个事务，再用至少一次投递换取不丢。':
    'A database commit and a message publish cannot happen atomically. Outbox writes the message into the same transaction, then trades at-least-once delivery for never losing it.',
  '业务写入 + Outbox': 'Business write + Outbox',
  '后台转发器': 'Background relay',
  '轮询未处理行，投递到 Broker，成功标记 ProcessedAt；失败按指数退避重试。':
    'Polls unprocessed rows, publishes to the broker, marks ProcessedAt on success, and retries failures with exponential backoff.',
  'at-least-once · 可能重复': 'at-least-once · duplicates possible',
  'Inbox 去重': 'Inbox deduplication',
  '以 MessageId 为主键先写 Inbox；已存在则直接跳过。去重与投影写在同一个本地事务。':
    'Writes to the Inbox first with MessageId as the primary key; skips if it already exists. Deduplication and projection share the same local transaction.',
  '反模式：': 'Anti-pattern:',
  '先': 'Call',
  '再': 'before',
  '。': '.',
  '进程在两步之间崩溃，消息已经发出，订单却没有落库；消费者查不到订单，重试也无法修复。':
    'If the process crashes between the two steps, the message is already sent while the order was never saved; consumers cannot find the order, and retries cannot fix it.',

  // DistributedResilience
  '假设一切都会失败': 'Assume everything will fail',
  '弹性不是加一个 Polly 包，而是为每个依赖写下明确的预算：等多久、试几次、什么时候放弃、失败给用户看什么。':
    'Resilience is not adding a Polly package; it is writing an explicit budget for every dependency: how long to wait, how many times to retry, when to give up, and what the user sees when it fails.',

  // DistributedObservability
  '一次请求，八个跨度': 'One request, eight spans',
  '日志告诉你发生了什么，指标告诉你正在发生什么，追踪告诉你时间花在了哪一跳。':
    'Logs tell you what happened, metrics tell you what is happening, and traces tell you where the time went.',

  // DistributedFallacies
  '分布式计算的八个谬误': 'The eight fallacies of distributed computing',
  '每一条都被真实事故验证过。把它们贴在架构评审的墙上。':
    'Every one has been proven by a real incident. Pin them on the wall of your architecture review.',

  // SagaPlayer
  '正常下单': 'Normal order',
  '支付拒绝': 'Payment declined',
  '配送超时': 'Shipping timeout',
  'Saga 执行中': 'Saga running',
  '补偿事务执行中': 'Compensating',
  '全部完成': 'All steps completed',
  '已回滚，状态一致': 'Rolled back, state consistent',
  '等待触发': 'Awaiting trigger',
  'Saga 故障模式': 'Saga failure mode',
  '执行': 'Execute',
  '重放': 'Replay',
  '执行中': 'Running',
  '失败': 'Failed',
  '已补偿': 'Compensated',

  // ServiceTopology
  '同步调用': 'Synchronous call',
  '异步事件 / 命令': 'Async event / command',
  'Aurora Commerce 服务拓扑图': 'Aurora Commerce service topology',
  '异步链路经 RabbitMQ 投递，图中的虚线不代表点对点长连接。同步链路一律带超时与熔断。':
    'Async links are delivered through RabbitMQ; dashed lines do not represent point-to-point long-lived connections. Sync links always carry timeouts and circuit breakers.',

  // TraceWaterfall
  '真正花在领域逻辑上的只有': 'Only',
  '；其余是鉴权、网络、数据库与序列化。优化的顺序，应该按这张图的宽度来。':
    ' is spent on domain logic; the rest is auth, network, database, and serialization. Optimize in proportion to the bar widths on this chart.',
}

export default uiDistributed
