import { architectureStructure } from '../architecture-structure'
import { contexts } from '../ddd/contexts'
import type { TreeRow } from './types'

// 01.3 is the project-level overview of the canonical 01.4 blueprint. Names,
// depths and notes come from architectureStructure; only the "other contexts"
// row is synthesized because the blueprint expands Ordering as the sample.
const overviewIds = [
  'sln', 'src', 'bb', 'bb-domain', 'bb-app', 'bb-infra', 'services', 'ordering',
  'ord-domain', 'ord-app', 'ord-infra', 'ord-api', 'ord-contracts',
  'tests', 'tests-domain', 'tests-app', 'tests-integration', 'tests-arch',
  'aspire', 'aspire-apphost', 'aspire-defaults', 'deploy',
] as const
const overviewById = new Map(architectureStructure.map((node) => [node.id, node]))
const overviewKind = { solution: 'solution', dir: 'dir', project: 'project', test: 'test' } as const
const otherContexts = contexts
  .filter((context) => !['identity', 'ordering', 'notification'].includes(context.id))
  .map((context) => context.name)
  .join(' / ')

export const solutionTree: TreeRow[] = overviewIds.flatMap((id): TreeRow[] => {
  const node = overviewById.get(id)
  if (!node || !(node.kind in overviewKind)) return []
  const row: TreeRow = {
    name: node.name,
    depth: node.depth,
    kind: overviewKind[node.kind as keyof typeof overviewKind],
    note: node.note,
  }
  if (id !== 'ord-contracts') return [row]
  return [row, { name: otherContexts, depth: 2, kind: 'meta', note: '同样的四层结构，独立 schema 与部署' }]
})

export const csprojSample = `<!-- Nexus.Ordering.Domain.csproj：零依赖，这是设计，不是巧合 -->
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <!-- 没有 PackageReference，没有 ProjectReference -->
</Project>

<!-- Nexus.Ordering.Infrastructure.csproj：只向内引用 -->
<Project Sdk="Microsoft.NET.Sdk">
  <ItemGroup>
    <ProjectReference Include="..\\Nexus.Ordering.Application\\Nexus.Ordering.Application.csproj" />
  </ItemGroup>
  <!-- 版本由根目录 Directory.Packages.props 统一管理，csproj 只声明引用 -->
  <ItemGroup>
    <PackageReference Include="Microsoft.EntityFrameworkCore" />
    <PackageReference Include="Npgsql.EntityFrameworkCore.PostgreSQL" />
    <PackageReference Include="MassTransit.RabbitMQ" />
  </ItemGroup>
</Project>`
