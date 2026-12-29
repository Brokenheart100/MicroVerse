import type { TestingPitfall } from './types'

// 六个让测试失去可信度的习惯；与 DDD / 架构章的反模式卡片同一套叙事。
export const testingPitfalls: TestingPitfall[] = [
  {
    title: '所有东西都走 E2E',
    symptom: '每个边界条件都启动 HTTP、数据库和容器。一次回归 40 秒起，开发者开始跳过测试，最后只在发布前跑一次。',
    fix: '按反馈速度分层：规则交给毫秒级 Domain 单测，编排交给 fake 端口，只有事务、映射与 HTTP 契约才进集成层。',
  },
  {
    title: 'Mock 领域模型与 DbContext',
    symptom: '测试断言的是 mock 的调用顺序；重构一行实现就红，真正的规则却没被验证。用 EF InMemory 还会漏掉关系约束与事务行为。',
    fix: '领域对象用真实实例；只在端口边界用 fake；数据库用 Testcontainers 跑真实 PostgreSQL，不用 InMemory Provider 自欺欺人。',
  },
  {
    title: 'Thread.Sleep 等异步结果',
    symptom: '测试靠 sleep 等待后台任务；CI 慢且随机失败。时间断言依赖 DateTimeOffset.UtcNow，每天跑出的结果都不一样。',
    fix: '时间通过 IClock 注入并固定 FakeClock，让用例保持确定性；异步直接 await，或等待可取消的条件；禁止 sleep、依赖执行顺序或共享静态状态。',
  },
  {
    title: '只断言“没抛异常”',
    symptom: '测试是绿的，但返回了错误的状态码、错误金额或少了 Outbox 行；覆盖率 90%，却没有验证一条不变式。',
    fix: '同时断言 Result / 错误码 / 最终状态 / 关键副作用（事件、Outbox）；覆盖率只用来发现盲区，不能当成质量目标。',
  },
  {
    title: '测试名与断言描述实现',
    symptom: 'Test1、TestCancel2；或者断言私有方法调用次数。行为没变、只是重构，测试却大面积变红，团队开始不信任红灯。',
    fix: '用 Operation_condition_expected 描述行为；只通过公共入口断言可观察结果。重构不该让它变红，行为变了才该变红。',
  },
  {
    title: '共享状态与顺序依赖',
    symptom: '单个测试通过，整套失败；换一个执行顺序就红。容器里的数据互相污染，重跑一次又“好了”。',
    fix: '每个测试自建数据、使用唯一幂等键 / 客户 Id；容器按程序集共享但不共享可变业务状态；失败应可稳定复现。',
  },
]
