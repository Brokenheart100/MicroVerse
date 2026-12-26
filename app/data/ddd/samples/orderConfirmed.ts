import { orderEventsSourceFile } from '../../code/files/order-events'

// 领域事件部分直接展示规范 OrderEvents.cs；OrderConfirmed 是其中的核心事件。
export const orderEventsCode = orderEventsSourceFile.code
export const orderConfirmedCode = orderEventsCode
