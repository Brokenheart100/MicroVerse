import type { CodeSample } from '../types'
import { placeOrderValidatorSourceFile } from '../../code/files/place-order-validator'

export const validationSample: CodeSample = {
  id: 'validation',
  label: '校验与事务中间件',
  file: 'Ordering.Application / Orders / PlaceOrderValidator.cs',
  note: 'Wolverine 用 Before / After / Finally 约定声明横切逻辑；中间件在编译期织入，顺序由策略决定。Program.cs 只在组合根注册一次（见 /architecture 的组合根样例），这里直接复用 /code 的规范源 PlaceOrderValidator.cs。',
  code: placeOrderValidatorSourceFile.code,
}
