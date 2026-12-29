import type { CiGate, LocalCommand } from './types'

// 本地命令阶梯：与 CI 中执行的命令保持同一套口径，不在流水线里引入另一套魔法。
export const localCommands: LocalCommand[] = [
  {
    id: 'inner-loop',
    phase: 'INNER LOOP',
    command: 'dotnet watch test --project tests/Nexus.Ordering.Domain.Tests',
    note: '保存即重跑领域测试；先看红灯，再写最少实现。',
  },
  {
    id: 'application',
    phase: 'PRE-COMMIT',
    command: 'dotnet test tests/Nexus.Ordering.Application.Tests',
    note: 'fake 端口验证用例编排；不需要 Docker。',
  },
  {
    id: 'architecture',
    phase: 'PRE-COMMIT',
    command: 'dotnet test tests/Nexus.Architecture.Tests',
    note: '结构红线；任何越界引用直接失败。',
  },
  {
    id: 'integration',
    phase: 'BEFORE PUSH',
    command: 'dotnet test tests/Nexus.Ordering.IntegrationTests',
    note: '真实 PostgreSQL / RabbitMQ；需要本机 Docker。',
  },
  {
    id: 'all',
    phase: 'MERGE GATE',
    command: 'dotnet test Nexus.sln -c Release',
    note: '合并前全量回归；CI 用 --no-build 复用刚构建的产物。',
  },
]

// 四道 CI 门禁：从静态约定到运行时证据，再到分支保护。
export const ciGates: CiGate[] = [
  {
    index: '01',
    title: '格式 + 零警告构建',
    en: 'format → build',
    detail: 'dotnet format --verify-no-changes 先检查 .editorconfig 约定；再以 -warnaserror 构建，可空引用、过时 API 等警告直接升级为失败。版本由 Directory.Packages.props 统一管理。',
  },
  {
    index: '02',
    title: '快车道：单测 + 架构',
    en: 'fast lane',
    detail: 'Domain / Application / Architecture 三个项目依次执行并上传 TRX；不需要 Docker，几十秒内给出第一轮反馈，架构红线与单元测试一起亮灯。',
  },
  {
    index: '03',
    title: '集成车道：真实依赖',
    en: 'integration lane',
    detail: 'GitHub 托管 runner 自带 Docker；Testcontainers 每次启动干净的 PostgreSQL / RabbitMQ。失败时上传 TRX 与日志，先定位是断言、迁移还是容器问题，再决定是否重跑。',
  },
  {
    index: '04',
    title: '分支保护：必需检查',
    en: 'required checks',
    detail: 'main 分支要求 fast-lane 与 integration 均通过，管理员也不得绕过；修复或回滚都要留下可审计记录。测试只有成为合并条件，才是真正的门禁。',
  },
]

export const ciWorkflowYaml = `name: ci

on:
  pull_request:
  push:
    branches: [main]

jobs:
  fast-lane:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          global-json-file: global.json
      - run: dotnet restore Nexus.sln
      - run: dotnet format Nexus.sln --verify-no-changes --no-restore
      - run: dotnet build Nexus.sln --no-restore -c Release -warnaserror
      - name: Domain + Application + Architecture
        run: |
          dotnet test tests/Nexus.Ordering.Domain.Tests --no-build -c Release --logger trx
          dotnet test tests/Nexus.Ordering.Application.Tests --no-build -c Release --logger trx
          dotnet test tests/Nexus.Architecture.Tests --no-build -c Release --logger trx
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: fast-lane-results
          path: "**/TestResults/*.trx"

  integration:
    needs: fast-lane
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          global-json-file: global.json
      - run: dotnet restore Nexus.sln
      - run: dotnet build Nexus.sln --no-restore -c Release -warnaserror
      - name: Integration (Testcontainers)
        run: dotnet test tests/Nexus.Ordering.IntegrationTests --no-build -c Release --logger trx
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: integration-results
          path: "**/TestResults/*.trx"
`
