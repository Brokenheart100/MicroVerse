import type { ConsistencyRow, RebuildStep, WhenNotItem } from './types'

export const consistencyRows: ConsistencyRow[] = [
  { action: '下单', write: '聚合落库 + Outbox 记录，同一事务', read: '订单列表暂不出现，直到投影器处理', lag: '通常 < 500ms' },
  { action: '支付成功', write: 'Payment 更新意图并发布事件', read: '订单状态从 Confirmed 变为 Paid', lag: '通常 < 1s' },
  { action: '库存预留', write: 'Inventory 扣减可售数量', read: '商品详情页可售数下降', lag: '通常 < 1s' },
  { action: '发货', write: 'Shipping 创建运单', read: '订单详情出现运单号与轨迹入口', lag: '通常 < 2s' },
  { action: '退款', write: 'Payment 发起退款并记录', read: '订单状态从 Paid 变为 Cancelled（RefundIssued 分支）', lag: '依赖渠道回调' },
]

export const whenNotCqrs: WhenNotItem[] = [
  {
    title: '只有 CRUD，没有规则',
    detail: '后台配置表、字典表、内容管理。直接仓储 + 映射，CQRS 只会增加文件数。',
  },
  {
    title: '读多写少，且查询极简单',
    detail: '一张表、一个主键查询。缓存或索引就能解决，不需要投影器。',
  },
  {
    title: '团队规模小于 3 人',
    detail: '同步模型已经足够；维护两套模型的心智成本高于收益。',
  },
  {
    title: '强一致是硬性合规要求',
    detail: '需要实时对账、不可延迟的监管报表时，先解决一致性，再考虑分离。',
  },
]

// Rebuilding a read model is routine: add a new projection, replay, verify, switch, retire.
export const rebuildSteps: RebuildStep[] = [
  { step: '01', title: '新增投影器', detail: '从事件流的起点开始消费，写入 order_details_v2，与旧表并存。' },
  { step: '02', title: '回放与校验', detail: '重放历史事件，对比新旧表的行数与关键字段，确认无偏差。' },
  { step: '03', title: '切换读路径', detail: '查询端点切到 v2，保留旧表一个发布周期用于回滚。' },
  { step: '04', title: '退役旧投影', detail: '删除旧表与旧消费者；投影器版本号写入部署清单。' },
]
