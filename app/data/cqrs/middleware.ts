import type { WolverineMiddleware } from './types'

export const wolverineMiddleware: WolverineMiddleware[] = [
  { name: 'OpenTelemetry', order: '01', scope: '所有消息', note: '框架内置；一个 handler 一个 Activity，父子关系自动串联。' },
  { name: 'FluentValidation', order: '02', scope: '命令', note: 'UseFluentValidation() 注册；校验失败直接短路，不进入事务。' },
  { name: 'IdempotencyMiddleware', order: '03', scope: '命令', note: '读取 Idempotency-Key，重复请求返回首次结果。' },
  { name: 'UnitOfWorkMiddleware', order: '04', scope: '命令', note: 'Before 开事务，After 提交，Finally 释放；只包裹 ICommand。' },
]
