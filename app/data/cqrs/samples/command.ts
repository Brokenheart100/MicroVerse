import type { CodeSample } from '../types'
import { placeOrderHandlerSourceFile } from '../../code/files/place-order-handler'
import { placeOrderEndpointExcerpt } from '../../code/files/orders-endpoints'

export const commandSample: CodeSample = {
  id: 'command',
  label: '命令与处理器',
  file: 'Ordering.Application / Orders / PlaceOrderHandler.cs · Ordering.Api / Endpoints / OrdersEndpoints.cs',
  note: 'Wolverine 按 Handle 约定发现处理器；端点注入 IMessageBus，用 InvokeAsync 调用命令。事务提交交给 UnitOfWorkMiddleware，处理器返回的 PlaceOrderResult 由端点按 PlaceOrderStatus 翻译成 HTTP 语义。两段代码都直接取自 /code 的规范源。',
  code: `${placeOrderHandlerSourceFile.code}\n\n${placeOrderEndpointExcerpt}`,
}
