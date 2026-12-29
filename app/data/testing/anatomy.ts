import type { TestAnatomyStep } from './types'

// 07.3 解剖一个聚合测试：Arrange / Act / Assert / Name 四步都只服务于一个行为。
export const testAnatomy: TestAnatomyStep[] = [
  {
    index: '01',
    label: 'Arrange',
    en: '准备',
    title: '用真实领域方法搭出前置状态',
    detail: 'PlaceOrder() 走真正的 Order.Place，FakeClock 固定 2026-03-14T09:30Z；不 mock 聚合，也不启动数据库或容器。',
  },
  {
    index: '02',
    label: 'Act',
    en: '执行',
    title: '只触发一次关键状态迁移',
    detail: 'Confirm → MarkPaid → Ship 每一步都断言成功，确保最后唯一的变量是 Cancel；测试因此能精确指出哪条规则失守。',
  },
  {
    index: '03',
    label: 'Assert',
    en: '断言',
    title: '结果、原因、最终状态三件事',
    detail: '先断言 result.IsFailure，再断言错误码是 OrderErrors.CannotCancel，最后确认订单仍是 Shipped——只断言“没有异常”不算测试。',
  },
  {
    index: '04',
    label: 'Name',
    en: '命名',
    title: '测试名就是规格说明书',
    detail: 'Cancel_after_shipped_is_rejected：操作_条件_期望结果。失败时 Shouldly 直接给出期望与实际，不用翻日志猜。',
  },
]
