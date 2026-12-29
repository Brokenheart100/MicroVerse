import type { VersionRow } from './types'

export const versions: VersionRow[] = [
  { component: '运行时', package: 'Microsoft.NETCore.App', version: '10.0', channel: 'LTS', note: '三年支持；容器基础镜像 mcr.microsoft.com/dotnet/aspnet:10.0' },
  { component: 'Web 框架', package: 'Microsoft.AspNetCore.App', version: '10.0', channel: 'GA', note: '随运行时发布，不单独引包' },
  { component: 'ORM', package: 'Microsoft.EntityFrameworkCore', version: '10.0', channel: 'GA', note: '写侧；迁移按服务独立管理' },
  { component: 'PostgreSQL', package: 'Npgsql.EntityFrameworkCore.PostgreSQL', version: '10.0', channel: 'GA', note: '与 EF Core 主版本对齐' },
  { component: '命令总线', package: 'WolverineFx', version: '6.x', channel: 'GA', note: 'Handle 约定 + 编译期中间件；事务策略按消息类型挂载' },
  { component: '消息总线', package: 'MassTransit', version: '8.x', channel: 'GA', note: 'RabbitMQ 与 Azure Service Bus 双传输' },
  { component: '校验', package: 'FluentValidation', version: '11.x', channel: 'GA', note: '只校验输入格式，业务规则在聚合' },
  { component: '弹性', package: 'Microsoft.Extensions.Http.Resilience', version: '9.x', channel: 'GA', note: '标准管道：超时、重试、熔断、舱壁' },
  { component: '遥测', package: 'OpenTelemetry.Extensions.Hosting', version: '1.9', channel: 'GA', note: 'OTLP exporter + Aspire dashboard' },
  { component: '测试', package: 'xunit.v3', version: '3.x', channel: 'GA', note: '并行集合与理论数据' },
  { component: '集成测试', package: 'Testcontainers.PostgreSql', version: '4.x', channel: 'GA', note: '每个测试程序集共享一组容器，用例用唯一幂等键隔离' },
  { component: '编排', package: 'Aspire.Hosting.AppHost', version: '13.x', channel: 'GA', note: '资源图 + 服务发现 + 健康检查' },
]
