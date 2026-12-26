import { distributedSamples } from '../../distributed'
import type { SourceFile } from '../types'

const outboxCode = distributedSamples.find((sample) => sample.id === 'outbox')!.code

export const outboxDispatcherSourceFile: SourceFile = {
  id: 'outbox-dispatcher',
  name: 'OutboxDispatcher.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Outbox/OutboxDispatcher.cs',
  project: 'Nexus.Ordering.Infrastructure',
  layer: 'infrastructure',
  summary: '后台投递器。至少一次投递、指数退避、失败不阻塞；重复由消费者 Inbox 去重。',
  tags: ['background service', 'at-least-once'],
  code: outboxCode,
}
