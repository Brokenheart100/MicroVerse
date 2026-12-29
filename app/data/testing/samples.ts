import {
  dependencyTestsSourceFile, orderTestsSourceFile, placeOrderEndpointTestsSourceFile,
  placeOrderHandlerTestsSourceFile, postgresFixtureSourceFile,
} from '../code'
import type { TestingSample } from './types'

/**
 * 只从 OrderTests.cs 的规范源中切出“已发货订单不可取消”这一个 [Fact]，
 * 供 07.3 解剖；如果规范源里的测试名或实现变了，这里会立刻报错而不是悄悄漂移。
 */
function extractAnnotatedTest(source: string, name: string): string {
  const signature = '    public void ' + name + '()'
  const methodStart = source.indexOf(signature)
  if (methodStart < 0)
    throw new Error('Canonical OrderTests.cs is missing: ' + name)
  const attributeStart = source.lastIndexOf('    [Fact]', methodStart)
  if (attributeStart < 0)
    throw new Error('Canonical OrderTests.cs has no [Fact] attribute: ' + name)

  const open = source.indexOf('{', methodStart)
  let depth = 0

  for (let index = open; index < source.length; index++) {
    const char = source[index]
    if (char === '{') depth++
    if (char === '}') {
      depth--
      if (depth === 0) return source.slice(attributeStart, index + 1)
    }
  }

  throw new Error('Canonical OrderTests.cs has an unclosed test: ' + name)
}

export const shippedCancelTestSnippet = extractAnnotatedTest(
  orderTestsSourceFile.code, 'Cancel_after_shipped_is_rejected',
)

// /testing 的样例 Tab 直接引用 /code 的规范源；PPT 式复制的“演示代码”在这里不存在。
export const testingSamples: TestingSample[] = [
  {
    id: 'domain',
    label: '领域单测',
    en: 'Domain unit tests',
    name: orderTestsSourceFile.name,
    file: orderTestsSourceFile.path,
    layerLabel: 'Domain.Tests · xUnit v3 + Shouldly',
    note: '用真实 Order 聚合与 FakeClock 直接验证状态机：Place 校验、改数量、确认、取消与发货后的拒绝。没有数据库、没有容器，失败在毫秒级出现。',
    command: 'dotnet test tests/Nexus.Ordering.Domain.Tests --filter FullyQualifiedName~OrderTests',
    code: orderTestsSourceFile.code,
  },
  {
    id: 'application',
    label: '应用用例',
    en: 'Use-case tests',
    name: placeOrderHandlerTestsSourceFile.name,
    file: placeOrderHandlerTestsSourceFile.path,
    layerLabel: 'Application.Tests · fake 端口',
    note: '不启动容器、不碰 EF Core：用 fake 端口驱动 PlaceOrderHandler.Handle，验证未上架短路、空行兜底与幂等重放；端口边界清楚，替身才安全。',
    command: 'dotnet test tests/Nexus.Ordering.Application.Tests --filter FullyQualifiedName~PlaceOrderHandlerTests',
    code: placeOrderHandlerTestsSourceFile.code,
  },
  {
    id: 'architecture',
    label: '架构门禁',
    en: 'Architecture fitness',
    name: dependencyTestsSourceFile.name,
    file: dependencyTestsSourceFile.path,
    layerLabel: 'Architecture.Tests · NetArchTest',
    note: 'NetArchTest 把依赖规则变成断言：Domain 不依赖任何技术程序集，Application 不引用 Infrastructure；行为全绿也绕不过这道门。',
    command: 'dotnet test tests/Nexus.Architecture.Tests',
    code: dependencyTestsSourceFile.code,
  },
  {
    id: 'fixture',
    label: '集成夹具',
    en: 'Testcontainers fixture',
    name: postgresFixtureSourceFile.name,
    file: postgresFixtureSourceFile.path,
    layerLabel: 'IntegrationTests · Testcontainers',
    note: '每个集成测试程序集共享一组容器：PostgreSQL 存真实 orders 与 Outbox，RabbitMQ 供消息适配器连接。xUnit v3 的 ValueTask 生命周期负责启动与释放，测试间用唯一幂等键隔离。',
    command: 'dotnet test tests/Nexus.Ordering.IntegrationTests',
    code: postgresFixtureSourceFile.code,
  },
  {
    id: 'integration',
    label: '集成测试',
    en: 'Integration tests',
    name: placeOrderEndpointTestsSourceFile.name,
    file: placeOrderEndpointTestsSourceFile.path,
    layerLabel: 'IntegrationTests · WebApplicationFactory',
    note: 'WebApplicationFactory 驱动真实 HTTP 管道，只把外部 Catalog 与认证换成测试替身，订单库保持真实：断言 201 + 订单落库 + Outbox 同事务 +1，以及未上架商品 409 不落库。',
    command: 'dotnet test tests/Nexus.Ordering.IntegrationTests --filter FullyQualifiedName~PlaceOrderEndpointTests',
    code: placeOrderEndpointTestsSourceFile.code,
  },
]
