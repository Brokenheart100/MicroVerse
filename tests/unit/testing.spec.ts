import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { architectureStructure } from '../../app/data/architecture-structure'
import {
  dependencyTestsSourceFile, orderConfigurationSourceFile, orderTestsSourceFile, placeOrderEndpointTestsSourceFile,
  placeOrderHandlerTestsSourceFile, postgresFixtureSourceFile, sourceFiles,
} from '../../app/data/code'
import {
  ciGates, ciWorkflowYaml, feedbackLoops, localCommands, shippedCancelTestSnippet,
  testAnatomy, testingPitfalls, testingSamples, testLayers, workflowScenarios, workflowStages,
} from '../../app/data/testing'

const zhCN = JSON.parse(readFileSync(new URL('../../i18n/locales/zh-CN.json', import.meta.url), 'utf8'))

const canonicalBySample = {
  domain: orderTestsSourceFile,
  application: placeOrderHandlerTestsSourceFile,
  architecture: dependencyTestsSourceFile,
  fixture: postgresFixtureSourceFile,
  integration: placeOrderEndpointTestsSourceFile,
} as const

describe('C# standard testing workflow', () => {
  it('lays out three feedback loops and four test layers matching the blueprint projects', () => {
    expect(feedbackLoops.map((loop) => loop.id)).toEqual(['inner', 'middle', 'outer'])
    for (const loop of feedbackLoops) {
      expect(loop.index, loop.id).toMatch(/^L[1-3]$/)
      expect(loop.title.length, loop.id).toBeGreaterThan(4)
      expect(loop.detail.length, loop.id).toBeGreaterThan(20)
      expect(loop.cue, loop.id).toBeTruthy()
      expect(loop.color, loop.id).toMatch(/^#[0-9a-f]{6}$/)
    }

    expect(testLayers.map((layer) => layer.id)).toEqual(['domain', 'application', 'architecture', 'integration'])
    expect(testLayers.map((layer) => layer.index)).toEqual(['01', '02', '03', '04'])
    const blueprintProjects = architectureStructure
      .filter((node) => node.kind === 'test')
      .map((node) => node.name.replace(/\/$/, ''))
    expect(new Set(testLayers.map((layer) => layer.project))).toEqual(new Set(blueprintProjects))
    for (const layer of testLayers) {
      expect(layer.command, layer.id).toContain(`tests/${layer.project}`)
      expect(layer.tool.length, layer.id).toBeGreaterThan(8)
      expect(layer.question.length, layer.id).toBeGreaterThan(8)
      expect(layer.scope.length, layer.id).toBeGreaterThan(10)
      expect(layer.limit.length, layer.id).toBeGreaterThan(10)
      expect(layer.color, layer.id).toMatch(/^#[0-9a-f]{6}$/)
    }
    // The feedback ladder gets progressively slower from inner unit tests to container-backed integration tests.
    expect(testLayers[0]!.feedback).toBe('< 1s')
    expect(testLayers[3]!.feedback).toContain('40s')
  })

  it('routes every regression to its intended gate and keeps the story tied to real canonical tests', () => {
    expect(workflowStages.map((stage) => stage.id)).toEqual(['domain', 'application', 'architecture', 'integration', 'gate'])
    expect(workflowStages.map((stage) => stage.index)).toEqual(['01', '02', '03', '04', '05'])
    for (const stage of workflowStages) {
      expect(stage.label, stage.id).toBeTruthy()
      expect(stage.en, stage.id).toBeTruthy()
      expect(stage.project, stage.id).toBeTruthy()
      expect(stage.command, stage.id).toBeTruthy()
      expect(stage.proves, stage.id).toBeTruthy()
      expect(stage.duration, stage.id).toBeTruthy()
      expect(stage.color, stage.id).toMatch(/^#[0-9a-f]{6}$/)
    }
    const gate = workflowStages.find((stage) => stage.id === 'gate')!
    expect(gate.command).toBe('gh pr checks --watch')
    expect(gate.proves).toContain('合并')
    // The first four gates run the same project commands that the test-layer matrix documents.
    for (const stage of workflowStages.slice(0, 4)) {
      const layer = testLayers.find((item) => item.id === stage.id)!
      expect(stage.command, stage.id).toBe(layer.command)
      expect(stage.project, stage.id).toBe(layer.project)
    }

    expect(workflowScenarios.map((scenario) => scenario.value)).toEqual(['clean', 'invariant', 'handler', 'boundary', 'transaction'])
    const expectedFailAt = {
      invariant: 'domain',
      handler: 'application',
      boundary: 'architecture',
      transaction: 'integration',
    } as const
    for (const scenario of workflowScenarios) {
      expect(scenario.label, scenario.value).toBeTruthy()
      expect(scenario.regression.length, scenario.value).toBeGreaterThan(10)
      expect(scenario.rationale.length, scenario.value).toBeGreaterThan(20)
      if (scenario.value === 'clean') {
        expect(scenario.failAt).toBeNull()
        continue
      }
      expect(scenario.failAt, scenario.value).toBe(expectedFailAt[scenario.value])
      const stage = workflowStages.find((item) => item.id === scenario.failAt)!
      expect(stage).toBeTruthy()
      expect(scenario.failingTest, scenario.value).toMatch(/^[A-Za-z]+\.[A-Za-z0-9_]+$/)
      expect(scenario.expected, scenario.value).toBeTruthy()
      expect(scenario.actual, scenario.value).toBeTruthy()
      expect(scenario.file, scenario.value).toMatch(/^[A-Za-z/]+\.cs$/)
      // The injected failing test must exist in the canonical source the story points at.
      const testName = scenario.failingTest!.split('.').at(-1)!
      const source = getCanonicalCodeForStage(scenario.failAt!)
      expect(source, scenario.failingTest).toContain(testName)
    }

    // The failure narratives use the same error vocabulary as the canonical samples.
    const byValue = (value: string) => workflowScenarios.find((scenario) => scenario.value === value)!
    expect(byValue('invariant').expected).toContain('IsFailure')
    expect(orderTestsSourceFile.code).toContain('result.Error.ShouldBe(OrderErrors.CannotCancel)')
    expect(byValue('handler').expected).toContain('ProductUnavailable')
    expect(byValue('handler').actual).toContain('Created')
    expect(placeOrderHandlerTestsSourceFile.code).toContain('OrderStatus.Draft')
    expect(byValue('boundary').actual).toContain('EntityFrameworkCore')
    expect(dependencyTestsSourceFile.code).toContain('"Microsoft.EntityFrameworkCore"')
    expect(byValue('transaction').actual).toContain('Outbox')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('ordering.outbox_messages')
  })

  it('reuses the canonical test sources for every sample and slices the anatomy snippet from OrderTests.cs', () => {
    expect(testingSamples.map((sample) => sample.id)).toEqual(['domain', 'application', 'architecture', 'fixture', 'integration'])
    for (const sample of testingSamples) {
      const canonical = canonicalBySample[sample.id]
      expect(sample.name, sample.id).toBe(canonical.name)
      expect(sample.file, sample.id).toBe(canonical.path)
      expect(sample.code, sample.id).toBe(canonical.code)
      expect(sample.note.length, sample.id).toBeGreaterThan(20)
      expect(sample.command, sample.id).toContain('dotnet test')
    }
    const testSources = sourceFiles.filter((file) => file.layer === 'tests')
    expect(testSources).toHaveLength(5)
    expect(new Set(testSources.map((file) => file.id))).toEqual(
      new Set(['order-tests', 'place-handler-tests', 'architecture-tests', 'postgres-fixture', 'order-endpoint-tests']),
    )

    // The snippet is a contiguous slice, not a retyped copy, and still contains the full Arrange/Act/Assert story.
    expect(orderTestsSourceFile.code).toContain(shippedCancelTestSnippet)
    expect(shippedCancelTestSnippet).toContain('[Fact]')
    expect(shippedCancelTestSnippet).toContain('public void Cancel_after_shipped_is_rejected()')
    expect(shippedCancelTestSnippet).toContain('order.Ship(Clock).IsSuccess.ShouldBeTrue();')
    expect(shippedCancelTestSnippet).toContain('result.IsFailure.ShouldBeTrue();')
    expect(shippedCancelTestSnippet).toContain('result.Error.ShouldBe(OrderErrors.CannotCancel);')
    expect(shippedCancelTestSnippet).toContain('order.Status.ShouldBe(OrderStatus.Shipped);')
    expect(shippedCancelTestSnippet.length).toBeLessThan(orderTestsSourceFile.code.length)
    expect(testAnatomy.map((step) => step.label)).toEqual(['Arrange', 'Act', 'Assert', 'Name'])
    expect(testAnatomy.map((step) => step.index)).toEqual(['01', '02', '03', '04'])
    for (const step of testAnatomy) {
      expect(step.title.length, step.label).toBeGreaterThan(5)
      expect(step.detail.length, step.label).toBeGreaterThan(20)
    }
  })

  it('keeps the local commands, CI gates and workflow YAML on the same four project lanes', () => {
    expect(localCommands).toHaveLength(5)
    for (const item of localCommands) {
      expect(item.command.startsWith('dotnet '), item.id).toBe(true)
      expect(item.note.length, item.id).toBeGreaterThan(8)
      expect(item.phase, item.id).toBeTruthy()
    }
    for (const layer of testLayers) {
      expect(localCommands.some((item) => item.command.includes(`tests/${layer.project}`)), layer.id).toBe(true)
    }
    expect(ciGates.map((gate) => gate.index)).toEqual(['01', '02', '03', '04'])
    for (const gate of ciGates) {
      expect(gate.title.length, gate.index).toBeGreaterThan(4)
      expect(gate.en, gate.index).toBeTruthy()
      expect(gate.detail.length, gate.index).toBeGreaterThan(20)
    }
    expect(ciWorkflowYaml).toContain('pull_request:')
    expect(ciWorkflowYaml).toContain('dotnet format Nexus.sln --verify-no-changes --no-restore')
    expect(ciWorkflowYaml).toContain('dotnet build Nexus.sln --no-restore -c Release -warnaserror')
    expect(ciWorkflowYaml).toContain('fast-lane:')
    expect(ciWorkflowYaml).toContain('integration:')
    expect(ciWorkflowYaml).toContain('needs: fast-lane')
    expect(ciWorkflowYaml).toContain('actions/upload-artifact@v4')
    expect(ciWorkflowYaml).not.toMatch(/Thread\.Sleep|Task\.Delay/)
    for (const projectPath of [
      'tests/Nexus.Ordering.Domain.Tests',
      'tests/Nexus.Ordering.Application.Tests',
      'tests/Nexus.Architecture.Tests',
      'tests/Nexus.Ordering.IntegrationTests',
    ]) {
      expect(ciWorkflowYaml).toContain(projectPath)
    }
  })

  it('keeps the six pitfalls and the test-suite hygiene rules in sync', () => {
    expect(testingPitfalls).toHaveLength(6)
    expect(new Set(testingPitfalls.map((pitfall) => pitfall.title)).size).toBe(6)
    for (const pitfall of testingPitfalls) {
      expect(pitfall.symptom.length, pitfall.title).toBeGreaterThan(20)
      expect(pitfall.fix.length, pitfall.title).toBeGreaterThan(20)
    }
    const combined = testingPitfalls.map((pitfall) => `${pitfall.title} ${pitfall.symptom} ${pitfall.fix}`).join(' ')
    for (const keyword of ['E2E', 'InMemory', 'Thread.Sleep', '确定性', '覆盖率']) expect(combined, keyword).toContain(keyword)

    // New test samples must stay deterministic and free of the banned async shortcuts.
    for (const file of [orderTestsSourceFile, placeOrderHandlerTestsSourceFile, postgresFixtureSourceFile, placeOrderEndpointTestsSourceFile]) {
      expect(file.code, file.name).not.toMatch(/Thread\.Sleep|Task\.Delay/)
      expect(file.code, file.name).not.toMatch(/\bMock<|Substitute\.For/)
    }
    expect(placeOrderHandlerTestsSourceFile.code).not.toMatch(/using Microsoft\.EntityFrameworkCore|DbContext|HttpClient/)
    expect(postgresFixtureSourceFile.code).toContain('public sealed class PostgresFixture : IAsyncLifetime')
    expect(postgresFixtureSourceFile.code).toContain('ValueTask InitializeAsync()')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('WebApplicationFactory<Program>')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('Database.Migrate()')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('ordering.orders')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('ordering.outbox_messages')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('HttpStatusCode.Created')
    expect(placeOrderEndpointTestsSourceFile.code).toContain('HttpStatusCode.Conflict')
    // The SQL the integration test runs must match the explicit EF Core column mapping.
    for (const column of ['id', 'status', 'total_amount']) {
      expect(orderConfigurationSourceFile.code, 'EF mapping column ' + column).toContain(`.HasColumnName("${column}")`)
      expect(placeOrderEndpointTestsSourceFile.code, 'integration SQL column ' + column).toContain(column)
    }
  })

  it('registers the testing chapter in navigation and the shared locale', () => {
    expect(zhCN.nav.testing).toEqual({ label: '测试', en: 'Testing' })
  })
})

function getCanonicalCodeForStage(stageId: string): string {
  switch (stageId) {
    case 'domain': return orderTestsSourceFile.code
    case 'application': return placeOrderHandlerTestsSourceFile.code
    case 'architecture': return dependencyTestsSourceFile.code
    case 'integration': return placeOrderEndpointTestsSourceFile.code
    default: throw new Error('No canonical test source for gate stage')
  }
}
