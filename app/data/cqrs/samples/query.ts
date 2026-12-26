import type { CodeSample } from '../types'
import { getOrderHandlerSourceFile } from '../../code/files/get-order-handler'

export const querySample: CodeSample = {
  id: 'query',
  label: '查询侧',
  file: 'Ordering.Application / Orders / GetOrderHandler.cs',
  note: '查询没有 ICommand 标记，UnitOfWorkMiddleware 不会包裹它；Wolverine 只负责发现 Handle 并调用。示例直接复用 /code 的规范源 GetOrderHandler.cs。',
  code: getOrderHandlerSourceFile.code,
}
