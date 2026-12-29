<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { workflowScenarios, workflowStages } from '~/data/testing'
import type { WorkflowScenarioValue } from '~/data/testing'

type PlayerState = 'idle' | 'running' | 'passed' | 'failed'
type StageStatus = 'pending' | 'active' | 'passed' | 'failed' | 'skipped'
type CliTone = 'cmd' | 'dim' | 'hint' | 'run' | 'pass' | 'gate' | 'fail' | 'detail' | 'blocked' | 'skipped' | 'final'

interface CliLine {
  text: string
  tone: CliTone
  cursor?: boolean
}

const FIRST_DELAY = 220
const STAGE_MS = 560
const REQUIRED_CHECKS = workflowStages.length - 1
const scenarioItems = workflowScenarios.map(({ label, value }) => ({ label, value }))

const toneClass: Record<CliTone, string> = {
  cmd: 'text-mist/90', dim: 'text-faint', hint: 'text-mist/80', run: 'text-aqua', pass: 'text-lime/85',
  gate: 'text-lime', fail: 'text-rose font-medium', detail: 'text-rose/75', blocked: 'text-rose font-semibold',
  skipped: 'pt-1 text-faint/70', final: 'pt-1 text-lime font-semibold',
}

const statusStyles: Record<StageStatus, { row: string; circle: string; line: string; label: string; proves: string }> = {
  pending: { row: '', circle: 'border-line bg-white/[0.02] text-faint', line: 'bg-white/[0.07]', label: 'text-mist/70', proves: 'text-faint' },
  active: { row: 'bg-ion/[0.07] ring-1 ring-inset ring-ion/20', circle: 'border-ion bg-ion text-white shadow-[0_0_18px_rgba(124,92,255,0.65)]', line: 'bg-ion/40', label: 'text-white', proves: 'text-white/90' },
  passed: { row: '', circle: 'border-lime/50 bg-lime/10 text-lime', line: 'bg-lime/25', label: 'text-white/85', proves: 'text-mist' },
  failed: { row: 'bg-rose/[0.07] ring-1 ring-inset ring-rose/25', circle: 'border-rose/60 bg-rose/15 text-rose', line: 'bg-rose/35', label: 'text-rose', proves: 'text-rose/85' },
  skipped: { row: 'opacity-45', circle: 'border-white/[0.06] text-faint/40', line: 'bg-white/[0.07]', label: 'text-mist/70', proves: 'text-faint' },
}

const statusMetaMap = {
  idle: { headline: '等待运行', badge: '待运行', icon: 'i-lucide-circle-play', badgeClass: 'border-white/10 bg-white/[0.03] text-faint', dotClass: 'bg-faint', headlineClass: 'text-white', footer: 'border-white/[0.06]', divider: 'border-white/[0.06]', chip: 'border-white/10 bg-white/[0.03] text-mist', status: 'text-mist', title: '待运行' },
  running: { headline: '五道门依次校验中', badge: '运行中', icon: 'i-lucide-loader-circle', badgeClass: 'border-aqua/35 bg-aqua/10 text-aqua', dotClass: 'bg-aqua', headlineClass: 'text-white', footer: 'border-ion/20 bg-ion/[0.025]', divider: 'border-ion/15', chip: 'border-aqua/35 bg-aqua/10 text-aqua', status: 'text-aqua', title: '运行中' },
  passed: { headline: '全部门禁通过，可以合并', badge: '已通过', icon: 'i-lucide-circle-check-big', badgeClass: 'border-lime/40 bg-lime/10 text-lime', dotClass: 'bg-lime', headlineClass: 'text-lime', footer: 'border-lime/20 bg-lime/[0.03]', divider: 'border-lime/15', chip: 'border-lime/40 bg-lime/10 text-lime', status: 'text-lime', title: '已通过' },
  failed: { headline: '流水线已阻断，禁止合并', badge: '已阻断', icon: 'i-lucide-circle-x', badgeClass: 'border-rose/40 bg-rose/10 text-rose', dotClass: 'bg-rose', headlineClass: 'text-rose', footer: 'border-rose/25 bg-rose/[0.04]', divider: 'border-rose/15', chip: 'border-rose/40 bg-rose/10 text-rose', status: 'text-rose', title: '已阻断' },
} as const

const state = ref<PlayerState>('idle')
const scenarioValue = ref<WorkflowScenarioValue>('clean')
const current = ref(-1)
const failedIndex = ref<number | null>(null)
const activeScenario = computed(() => workflowScenarios.find(scenario => scenario.value === scenarioValue.value) ?? workflowScenarios[0]!)

let timers: ReturnType<typeof setTimeout>[] = []
let runId = 0

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
  runId += 1
}

function reset() {
  clearTimers()
  state.value = 'idle'
  current.value = -1
  failedIndex.value = null
}

function run() {
  reset()
  const token = runId
  const failAt = activeScenario.value.failAt
  const failIndex = failAt === null ? -1 : workflowStages.findIndex(stage => stage.id === failAt)
  const lastIndex = workflowStages.length - 1
  state.value = 'running'
  workflowStages.forEach((_, index) => {
    timers.push(setTimeout(() => {
      if (state.value !== 'running' || token !== runId) return
      current.value = index
      if (index === failIndex) {
        failedIndex.value = index
        state.value = 'failed'
      }
    }, FIRST_DELAY + index * STAGE_MS))
  })
  // The final gate also stays active for one beat before the run is marked passed.
  if (failIndex !== lastIndex) {
    timers.push(setTimeout(() => {
      if (state.value !== 'running' || token !== runId) return
      state.value = 'passed'
    }, FIRST_DELAY + workflowStages.length * STAGE_MS))
  }
}

function chooseScenario(value: unknown) {
  if (state.value === 'running') return
  // Reka emits undefined when the pressed pill is clicked again: keep the selection and only reset.
  const next = workflowScenarios.find(scenario => scenario.value === value)
  if (next) scenarioValue.value = next.value
  reset()
}

function statusOf(index: number): StageStatus {
  if (state.value === 'idle') return 'pending'
  if (state.value === 'passed') return 'passed'
  if (state.value === 'failed') {
    if (index === failedIndex.value) return 'failed'
    return failedIndex.value !== null && index > failedIndex.value ? 'skipped' : 'passed'
  }
  if (index < current.value) return 'passed'
  return index === current.value ? 'active' : 'pending'
}

const stages = computed(() => workflowStages.map((stage, index) => {
  const status = statusOf(index)
  return { ...stage, status, isLast: index === workflowStages.length - 1, styles: statusStyles[status] }
}))
const passedCount = computed(() => stages.value.filter(stage => stage.status === 'passed').length)
const statusMeta = computed(() => statusMetaMap[state.value])
const runMeta = computed(() => (state.value === 'running'
  ? { label: '运行中…', icon: 'i-lucide-loader-circle' }
  : state.value === 'idle' ? { label: '运行流水线', icon: 'i-lucide-play' } : { label: '重放', icon: 'i-lucide-rotate-ccw' }))

const terminalLines = computed<CliLine[]>(() => {
  const scenario = activeScenario.value
  if (state.value === 'idle') {
    return [{ text: `$ # ready — ${workflowStages.length} gates await`, tone: 'dim' }, { text: '选择回归场景，点击运行流水线', tone: 'hint', cursor: true }]
  }
  if (state.value === 'running' && current.value < 0) {
    return [{ text: `$ # running — ${scenario.label}`, tone: 'dim' }, { text: '… running', tone: 'run', cursor: true }]
  }
  const lines: CliLine[] = []
  workflowStages.forEach((stage, index) => {
    const status = statusOf(index)
    if (status === 'pending' || status === 'skipped') return
    lines.push({ text: `$ ${stage.command}`, tone: 'cmd' })
    if (status === 'active') {
      lines.push({ text: '… running', tone: 'run', cursor: true })
    } else if (status === 'passed') {
      if (stage.id === 'gate') lines.push({ text: `✓ required checks ${REQUIRED_CHECKS}/${REQUIRED_CHECKS} — all green`, tone: 'gate' })
      else lines.push({ text: `✓ ${stage.proves} · ${stage.duration}`, tone: 'pass' })
    } else {
      lines.push({ text: `✗ ${scenario.failingTest ?? 'test failed'}`, tone: 'fail' })
      if (scenario.expected) lines.push({ text: `expected: ${scenario.expected}`, tone: 'detail' })
      if (scenario.actual) lines.push({ text: `actual: ${scenario.actual}`, tone: 'detail' })
      if (scenario.file) lines.push({ text: `at: ${scenario.file}`, tone: 'detail' })
      lines.push({ text: '→ pipeline blocked — merge denied', tone: 'blocked' })
      if (index < workflowStages.length - 1) lines.push({ text: '- skipped: 后续门禁未执行', tone: 'skipped' })
    }
  })
  if (state.value === 'passed') lines.push({ text: '✓ all required checks passed — merge allowed', tone: 'final' })
  return lines
})

const footerCopy = computed(() => {
  const target = workflowStages.find(stage => stage.id === activeScenario.value.failAt)
  const failedStage = failedIndex.value !== null ? workflowStages[failedIndex.value] : undefined
  const expected = target ? `预期在「${target.label}」被拦住` : '预期五道门全部通过'
  const summary = state.value === 'running'
    ? `正在依次校验 ${workflowStages.length} 道门禁 — ${activeScenario.value.label}`
    : state.value === 'passed'
      ? `${workflowStages.length} 道门禁全部放行，允许合并`
      : state.value === 'failed' ? `${failedStage?.label ?? '门禁'}拦住回归，禁止合并，请修复后重放` : `已选「${activeScenario.value.label}」— 点击“运行流水线”开始`
  return { expected, summary }
})

onBeforeUnmount(clearTimers)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <RevealOnScroll>
        <SectionHeading index="07.2" kicker="The standard flow" title="五道门，拦住不同类型的错" lead="测试不是“跑一遍看有没有红”。每一层只回答一个问题：领域规则对吗？用例编排对吗？依赖方向守住了吗？真实事务与 Outbox 一致吗？最后，CI 才允许合并。" />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="mt-10">
          <UCard class="relative" :ui="{ body: 'p-0 sm:p-0' }">
            <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ion/60 to-transparent" />
            <header class="flex flex-wrap items-start justify-between gap-x-4 gap-y-4 border-b border-line/70 px-5 py-5 sm:px-6">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span class="relative flex size-2 shrink-0">
                    <span v-if="state === 'running'" class="absolute inline-flex size-full animate-ping rounded-full bg-aqua/60 motion-reduce:animate-none" />
                    <span class="relative inline-flex size-2 rounded-full" :class="statusMeta.dotClass" />
                  </span>
                  <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">dotnet test · 标准测试流水线</p>
                  <span class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] leading-4 tracking-[0.06em]" :class="statusMeta.badgeClass"><UIcon :name="statusMeta.icon" class="size-3" :class="{ 'animate-spin motion-reduce:animate-none': state === 'running' }" />{{ statusMeta.badge }}</span>
                </div>
                <h3 class="mt-2 font-display text-lg tracking-[-0.01em] sm:text-xl" :class="statusMeta.headlineClass">{{ statusMeta.headline }}</h3>
              </div>
              <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                <UToggleGroup
                  :model-value="scenarioValue" :items="scenarioItems" :disabled="state === 'running'"
                  color="neutral" variant="ghost" active-color="neutral" active-variant="ghost"
                  aria-label="选择回归场景"
                  class="flex max-w-full flex-wrap items-center gap-0.5 rounded-2xl border border-line bg-ink/60 p-1 sm:rounded-full"
                  :ui="{
                    item: 'whitespace-nowrap px-2.5 py-1.5 text-[11px] font-normal leading-[16.5px] text-faint transition-colors hover:bg-transparent hover:text-mist active:bg-transparent aria-pressed:bg-white/10! aria-pressed:text-white aria-pressed:hover:bg-white/10! aria-pressed:hover:text-white aria-pressed:active:bg-white/10! disabled:opacity-50',
                  }"
                  @update:model-value="chooseScenario"
                />
                <UButton
                  type="button" color="primary" variant="solid" :disabled="state === 'running'"
                  :leading-icon="runMeta.icon" :label="runMeta.label"
                  class="min-w-[7.25rem] shrink-0 justify-center gap-2 whitespace-nowrap bg-ion px-4 py-2 text-xs font-semibold text-white hover:bg-ion-soft disabled:opacity-70"
                  :ui="{ leadingIcon: state === 'running' ? 'size-3.5 animate-spin motion-reduce:animate-none' : 'size-3.5' }"
                  @click="run"
                />
              </div>
            </header>
            <div class="grid gap-5 p-4 sm:p-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:p-6">
              <div class="min-w-0">
                <div class="flex items-center justify-between gap-2 px-2.5 pb-1.5 sm:px-3">
                  <span class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">gates · {{ workflowStages.length }} stages</span>
                  <span class="font-mono text-[9px] uppercase tracking-[0.16em]" :class="state === 'failed' ? 'text-rose/80' : 'text-faint'">{{ passedCount }} / {{ workflowStages.length }} passed</span>
                </div>
                <ol aria-label="测试流水线门禁">
                  <li
                    v-for="stage in stages"
                    :key="stage.id"
                    :data-stage="stage.id"
                    :data-status="stage.status"
                    class="relative flex gap-3 rounded-xl px-2.5 py-3 transition-colors duration-300 sm:gap-4 sm:px-3"
                    :class="stage.styles.row"
                  >
                    <div class="relative flex w-7 shrink-0 justify-center">
                      <span v-if="!stage.isLast" class="absolute left-1/2 top-8 -bottom-6 w-px -translate-x-1/2 transition-colors duration-300" :class="stage.styles.line" />
                      <span class="relative z-10 mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border font-mono text-[10px] transition-all duration-300" :class="stage.styles.circle">
                        <UIcon v-if="stage.status === 'passed'" name="i-lucide-check" class="size-3.5" />
                        <UIcon v-else-if="stage.status === 'failed'" name="i-lucide-x" class="size-3.5" />
                        <template v-else>{{ stage.index }}</template>
                      </span>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span class="h-3.5 w-[3px] shrink-0 rounded-full" :class="stage.status === 'skipped' ? 'opacity-30' : 'opacity-80'" :style="{ backgroundColor: stage.color }" aria-hidden="true" />
                        <span class="text-[13px] font-medium leading-5 transition-colors duration-300" :class="stage.styles.label">{{ stage.label }}</span>
                        <span class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">{{ stage.en }}</span>
                        <span class="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-faint"><UIcon name="i-lucide-timer" class="size-3" />{{ stage.duration }}</span>
                      </div>
                      <p class="mt-1 font-mono text-[10px] leading-relaxed text-faint/90 [overflow-wrap:anywhere]">{{ stage.project }}</p>
                      <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p class="text-[11.5px] leading-relaxed transition-colors duration-300" :class="stage.styles.proves">{{ stage.proves }}</p>
                        <span v-if="stage.status === 'active'" class="inline-flex items-center rounded-full border border-ion/35 bg-ion/10 px-2 py-0.5 font-mono text-[9px] leading-3 text-ion-soft">运行中</span>
                        <span v-else-if="stage.status === 'failed'" class="inline-flex items-center rounded-full border border-rose/40 bg-rose/10 px-2 py-0.5 font-mono text-[9px] leading-3 text-rose">失败 · 已阻断</span>
                        <span v-else-if="stage.status === 'skipped'" class="inline-flex items-center rounded-full border border-white/[0.07] bg-white/[0.02] px-2 py-0.5 font-mono text-[9px] leading-3 text-faint">跳过</span>
                        <span v-else-if="stage.status === 'passed' && stage.id === 'gate'" class="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-2 py-0.5 font-mono text-[9px] leading-3 text-lime"><UIcon name="i-lucide-shield-check" class="size-2.5" />可合并</span>
                      </div>
                    </div>
                  </li>
                </ol>
              </div>
              <div class="flex min-w-0 flex-col">
                <div class="flex min-h-[210px] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070810] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
                  <div class="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
                    <span class="flex items-center gap-1.5" aria-hidden="true">
                      <span class="size-2 rounded-full bg-rose/70" /><span class="size-2 rounded-full bg-amber/70" /><span class="size-2 rounded-full bg-lime/70" />
                    </span>
                    <span class="ml-1 flex min-w-0 items-center gap-1.5 font-mono text-[10px] text-faint">
                      <UIcon name="i-lucide-terminal" class="size-3.5 shrink-0 text-aqua/70" />
                      <span class="truncate">nexus / ordering — dotnet test</span>
                    </span>
                    <span class="ml-auto shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-faint/70">bash</span>
                  </div>
                  <div role="log" aria-label="dotnet test 终端输出" class="flex-1 space-y-1.5 px-4 py-4 font-mono text-[11px] leading-relaxed sm:px-5">
                    <p v-for="(line, lineIndex) in terminalLines" :key="lineIndex" class="whitespace-pre-wrap [overflow-wrap:anywhere]" :class="toneClass[line.tone]">{{ line.text }}<span v-if="line.cursor" class="ml-0.5 inline-block h-3 w-1.5 translate-y-[1px] animate-pulse bg-aqua/80 motion-reduce:animate-none" aria-hidden="true" /></p>
                  </div>
                </div>
              </div>
            </div>
            <footer class="border-t px-4 py-4 transition-colors duration-500 sm:px-5 sm:py-5" :class="statusMeta.footer">
              <div class="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                <span class="font-mono text-[9px] uppercase tracking-[0.22em] text-faint">scenario</span>
                <span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] leading-none" :class="statusMeta.chip"><UIcon :name="statusMeta.icon" class="size-3" :class="{ 'animate-spin motion-reduce:animate-none': state === 'running' }" />{{ activeScenario.label }}</span>
                <span class="font-mono text-[10px] leading-relaxed text-faint">{{ footerCopy.expected }}</span>
              </div>
              <div class="mt-4 grid gap-4 md:grid-cols-2 md:gap-0">
                <div class="min-w-0 md:pr-6">
                  <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">注入的回归</p>
                  <p class="mt-1.5 text-[12.5px] leading-relaxed text-mist">{{ activeScenario.regression }}</p>
                </div>
                <div class="min-w-0 border-t pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0" :class="[statusMeta.divider, state === 'failed' ? 'text-rose/80' : 'text-mist/85']">
                  <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">为什么是这一层</p>
                  <p class="mt-1.5 text-[12.5px] leading-relaxed">{{ activeScenario.rationale }}</p>
                </div>
              </div>
              <div role="status" aria-live="polite" aria-atomic="true" class="mt-4 flex items-start gap-2 border-t pt-3.5" :class="statusMeta.divider">
                <UIcon :name="statusMeta.icon" class="mt-0.5 size-3.5 shrink-0" :class="[statusMeta.status, { 'animate-spin motion-reduce:animate-none': state === 'running' }]" />
                <p class="font-mono text-[11px] leading-relaxed" :class="statusMeta.status"><span class="font-semibold">{{ statusMeta.title }}</span><span class="mx-1 opacity-40"> · </span>{{ footerCopy.summary }}</p>
              </div>
            </footer>
          </UCard>
        </div>
      </RevealOnScroll>
    </div>
  </section>
</template>
