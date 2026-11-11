<script setup lang="ts">
import { Check, Play, RotateCcw, X } from 'lucide-vue-next'
import { computed, onBeforeUnmount, ref } from 'vue'
import { sagaSteps } from '~/data/distributed'

type Phase = 'idle' | 'forward' | 'compensate' | 'done' | 'failed'
type FailureMode = 'none' | 'payment' | 'shipping'
type StepStatus = 'pending' | 'active' | 'done' | 'failed' | 'compensated' | 'skipped'

const phase = ref<Phase>('idle')
const failureMode = ref<FailureMode>('none')
const forwardIndex = ref(-1)
const failedAt = ref<number | null>(null)
const compensated = ref(0)

let timers: ReturnType<typeof setTimeout>[] = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function reset() {
  clearTimers()
  phase.value = 'idle'
  forwardIndex.value = -1
  failedAt.value = null
  compensated.value = 0
}

function scheduleForward(index: number) {
  timers.push(
    setTimeout(() => {
      if (phase.value !== 'forward') return

      const shouldFail =
        (failureMode.value === 'payment' && index === 1) ||
        (failureMode.value === 'shipping' && index === 3)

      forwardIndex.value = index

      if (shouldFail) {
        failedAt.value = index
        phase.value = 'compensate'
        if (index > 0) {
          scheduleCompensation(index - 1)
        } else {
          phase.value = 'failed'
        }
        return
      }

      if (index === sagaSteps.length - 1) {
        phase.value = 'done'
        return
      }

      scheduleForward(index + 1)
    }, index === 0 ? 280 : 760),
  )
}

function scheduleCompensation(index: number) {
  timers.push(
    setTimeout(() => {
      compensated.value += 1
      if (index === 0) {
        phase.value = 'failed'
        return
      }
      scheduleCompensation(index - 1)
    }, 680),
  )
}

function run() {
  reset()
  phase.value = 'forward'
  scheduleForward(0)
}

function chooseFailure(mode: FailureMode) {
  if (phase.value === 'forward' || phase.value === 'compensate') return
  failureMode.value = mode
  reset()
}

function statusOf(index: number): StepStatus {
  if (phase.value === 'idle') return 'pending'
  if (phase.value === 'done') return 'done'

  if (failedAt.value !== null) {
    if (index === failedAt.value) return 'failed'
    if (index > failedAt.value) return 'skipped'
    return compensated.value >= failedAt.value - index ? 'compensated' : 'done'
  }

  if (index < forwardIndex.value) return 'done'
  if (index === forwardIndex.value) return 'active'
  return 'pending'
}

const phaseLabel = computed(() => {
  switch (phase.value) {
    case 'forward':
      return { text: 'Saga 执行中', color: '#a78bfa' }
    case 'compensate':
      return { text: '补偿事务执行中', color: '#ffb86b' }
    case 'done':
      return { text: '全部完成', color: '#d4ff6b' }
    case 'failed':
      return { text: '已回滚，状态一致', color: '#ff7a9c' }
    default:
      return { text: '等待触发', color: '#6b7189' }
  }
})

const isActive = computed(() => phase.value === 'forward' || phase.value === 'compensate')

const stateLine = computed(() => {
  if (phase.value === 'idle') return 'saga_state = Awaiting'
  if (phase.value === 'done') return 'saga_state = Completed'
  if (phase.value === 'failed') return 'saga_state = Compensated'
  if (phase.value === 'compensate') return `saga_state = Compensating(${compensated.value})`
  const step = sagaSteps[Math.max(forwardIndex.value, 0)]!
  return `saga_state = Executing(${step.action})`
})

onBeforeUnmount(clearTimers)
</script>

<template>
  <div class="panel relative overflow-hidden">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 px-5 py-5 sm:px-6">
      <div>
        <p class="font-mono text-[10px] uppercase tracking-[0.26em] text-faint">saga · order placement</p>
        <div class="mt-1.5 flex items-center gap-2.5">
          <span
            class="size-2 rounded-full"
            :style="{ backgroundColor: phaseLabel.color, boxShadow: `0 0 12px ${phaseLabel.color}` }"
          />
          <h3 class="font-display text-lg text-white sm:text-xl">{{ phaseLabel.text }}</h3>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="flex items-center rounded-full border border-line bg-ink/60 p-1">
          <button
            v-for="mode in [
              { id: 'none', label: '正常下单' },
              { id: 'payment', label: '支付拒绝' },
              { id: 'shipping', label: '配送超时' },
            ]"
            :key="mode.id"
            type="button"
            class="rounded-full px-3 py-1.5 text-[11px] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            :class="failureMode === mode.id ? 'bg-white/10 text-white' : 'text-faint hover:text-mist'"
            :disabled="isActive"
            @click="chooseFailure(mode.id as FailureMode)"
          >
            {{ mode.label }}
          </button>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full bg-ion px-4 py-2 text-xs font-semibold text-white transition hover:bg-ion-soft"
          @click="run"
        >
          <component :is="phase === 'idle' ? Play : RotateCcw" class="size-3.5" />
          {{ phase === 'idle' ? '执行' : '重放' }}
        </button>
      </div>
    </header>

    <ol class="px-4 py-4 sm:px-6">
      <li
        v-for="(step, index) in sagaSteps"
        :key="step.id"
        class="relative grid gap-3 rounded-xl px-2 py-3 transition-colors duration-300 sm:grid-cols-[auto,1.25fr,1fr] sm:gap-5 sm:px-3"
        :class="{
          'bg-white/[0.025]': statusOf(index) === 'active',
          'bg-rose/[0.06]': statusOf(index) === 'failed',
          'bg-amber/[0.05]': statusOf(index) === 'compensated',
          'opacity-45': statusOf(index) === 'skipped',
        }"
      >
        <div class="flex items-center gap-3 sm:w-11 sm:flex-col sm:items-start sm:gap-2">
          <span
            class="grid size-7 place-items-center rounded-full border font-mono text-[10px] transition-all duration-300"
            :class="{
              'border-lime/50 bg-lime/10 text-lime': statusOf(index) === 'done',
              'border-ion bg-ion text-white shadow-[0_0_16px_rgba(124,92,255,0.6)]': statusOf(index) === 'active',
              'border-rose/60 bg-rose/15 text-rose': statusOf(index) === 'failed',
              'border-amber/60 bg-amber/10 text-amber': statusOf(index) === 'compensated',
              'border-line text-faint': statusOf(index) === 'pending' || statusOf(index) === 'skipped',
            }"
          >
            <Check v-if="statusOf(index) === 'done'" class="size-3.5" />
            <X v-else-if="statusOf(index) === 'failed'" class="size-3.5" />
            <RotateCcw v-else-if="statusOf(index) === 'compensated'" class="size-3" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint sm:text-center">
            {{ step.service }}
          </span>
        </div>

        <div class="min-w-0 border-l border-line/60 pl-4 sm:border-0 sm:pl-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-[12px]" :style="{ color: step.color }">{{ step.action }}</span>
            <span
              v-if="statusOf(index) === 'active'"
              class="rounded-full border border-ion/40 bg-ion/10 px-2 py-0.5 font-mono text-[9px] text-ion-soft"
            >
              执行中
            </span>
            <span
              v-else-if="statusOf(index) === 'failed'"
              class="rounded-full border border-rose/40 bg-rose/10 px-2 py-0.5 font-mono text-[9px] text-rose"
            >
              失败
            </span>
            <span
              v-else-if="statusOf(index) === 'compensated'"
              class="rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9px] text-amber"
            >
              已补偿
            </span>
          </div>
          <p class="mt-1 text-[12px] leading-relaxed text-mist">{{ step.forward }}</p>
        </div>

        <div class="min-w-0 border-t border-dashed border-line/60 pt-2.5 sm:border-0 sm:border-l sm:pl-4 sm:pt-0">
          <div class="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
            <RotateCcw class="size-3" />
            compensation
          </div>
          <p
            class="mt-1 text-[11.5px] leading-relaxed transition-colors duration-300"
            :class="statusOf(index) === 'compensated' ? 'text-amber' : 'text-faint'"
          >
            {{ step.compensation }}
          </p>
        </div>
      </li>
    </ol>

    <footer class="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 bg-ink/40 px-5 py-3.5 font-mono text-[10px] text-faint sm:px-6">
      <span>{{ stateLine }}</span>
      <span class="hidden sm:inline">saga_id = 8f2c-4d1a · persisted in ordering.saga_state</span>
      <span class="text-faint/70">at-least-once + idempotent compensation</span>
    </footer>
  </div>
</template>
