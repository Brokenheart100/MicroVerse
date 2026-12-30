<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { sagaSteps as rawSagaSteps } from '~/data/distributed'

type Phase = 'idle' | 'forward' | 'compensate' | 'done' | 'failed'
type FailureMode = 'none' | 'payment' | 'shipping'
type StepStatus = 'pending' | 'active' | 'done' | 'failed' | 'compensated' | 'skipped'

const { tr, localize } = useContent()
const sagaSteps = localize(rawSagaSteps)

const failureModes: { value: FailureMode; label: string }[] = [
  { value: 'none', label: tr('正常下单') },
  { value: 'payment', label: tr('支付拒绝') },
  { value: 'shipping', label: tr('配送超时') },
]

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

function chooseFailure(value: unknown) {
  if (phase.value === 'forward' || phase.value === 'compensate') return
  // A single toggle group emits undefined when the pressed pill is clicked again;
  // keep that mode selected and just reset the player.
  if (value === 'none' || value === 'payment' || value === 'shipping') failureMode.value = value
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
      return { text: tr('Saga 执行中'), color: 'var(--nx-violet)' }
    case 'compensate':
      return { text: tr('补偿事务执行中'), color: 'var(--nx-amber)' }
    case 'done':
      return { text: tr('全部完成'), color: 'var(--nx-lime)' }
    case 'failed':
      return { text: tr('已回滚，状态一致'), color: 'var(--nx-rose)' }
    default:
      return { text: tr('等待触发'), color: 'var(--nx-slate)' }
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
  <UCard class="relative" :ui="{ body: 'p-0 sm:p-0' }">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 px-5 py-5 sm:px-6">
      <div>
        <p class="font-mono text-[10px] uppercase tracking-[0.26em] text-faint">saga · order placement</p>
        <div class="mt-1.5 flex items-center gap-2.5">
          <span
            class="size-2 rounded-full"
            :style="{ backgroundColor: phaseLabel.color, boxShadow: `0 0 12px ${withAlpha(phaseLabel.color, 60)}` }"
          />
          <h3 class="font-display text-lg text-white sm:text-xl">{{ phaseLabel.text }}</h3>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UToggleGroup
          :model-value="failureMode"
          :items="failureModes"
          :disabled="isActive"
          color="neutral"
          variant="ghost"
          active-color="neutral"
          active-variant="ghost"
          :aria-label="tr('Saga 故障模式')"
          class="flex items-center gap-0 rounded-full border border-line bg-ink/60 p-1"
          :ui="{
            item: 'px-3 py-1.5 text-[11px] font-normal leading-[16.5px] text-faint transition-colors hover:bg-transparent hover:text-mist active:bg-transparent aria-pressed:bg-white/10! aria-pressed:text-white aria-pressed:hover:bg-white/10! aria-pressed:hover:text-white aria-pressed:active:bg-white/10! disabled:opacity-50',
          }"
          @update:model-value="chooseFailure"
        />
        <UButton
          type="button"
          color="primary"
          variant="solid"
          :leading-icon="phase === 'idle' ? 'i-lucide-play' : 'i-lucide-rotate-ccw'"
          :label="phase === 'idle' ? tr('执行') : tr('重放')"
          class="gap-2 bg-ion px-4 py-2 text-xs font-semibold text-on-accent hover:bg-ion-soft"
          :ui="{ leadingIcon: 'size-3.5' }"
          @click="run"
        />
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
              'border-ion bg-ion text-on-accent shadow-[0_0_16px_color-mix(in_srgb,var(--nx-ion)_60%,transparent)]': statusOf(index) === 'active',
              'border-rose/60 bg-rose/15 text-rose': statusOf(index) === 'failed',
              'border-amber/60 bg-amber/10 text-amber': statusOf(index) === 'compensated',
              'border-line text-faint': statusOf(index) === 'pending' || statusOf(index) === 'skipped',
            }"
          >
            <UIcon v-if="statusOf(index) === 'done'" name="i-lucide-check" class="size-3.5" />
            <UIcon v-else-if="statusOf(index) === 'failed'" name="i-lucide-x" class="size-3.5" />
            <UIcon v-else-if="statusOf(index) === 'compensated'" name="i-lucide-rotate-ccw" class="size-3" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint sm:text-center">
            {{ step.service }}
          </span>
        </div>

        <div class="min-w-0 border-l border-line/60 pl-4 sm:border-0 sm:pl-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-[12px]" :style="{ color: step.color }">{{ step.action }}</span>
            <UBadge
              v-if="statusOf(index) === 'active'"
              color="primary"
              variant="subtle"
              size="xs"
              class="border border-ion/40 bg-ion/10 px-2 py-0.5 font-mono text-[9px] font-normal leading-[13.5px] text-ion-soft ring-0"
            >
              {{ tr('执行中') }}
            </UBadge>
            <UBadge
              v-else-if="statusOf(index) === 'failed'"
              color="error"
              variant="subtle"
              size="xs"
              class="border border-rose/40 bg-rose/10 px-2 py-0.5 font-mono text-[9px] font-normal leading-[13.5px] text-rose ring-0"
            >
              {{ tr('失败') }}
            </UBadge>
            <UBadge
              v-else-if="statusOf(index) === 'compensated'"
              color="warning"
              variant="subtle"
              size="xs"
              class="border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9px] font-normal leading-[13.5px] text-amber ring-0"
            >
              {{ tr('已补偿') }}
            </UBadge>
          </div>
          <p class="mt-1 text-[12px] leading-relaxed text-mist">{{ step.forward }}</p>
        </div>

        <div class="min-w-0 border-t border-dashed border-line/60 pt-2.5 sm:border-0 sm:border-l sm:pl-4 sm:pt-0">
          <div class="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
            <UIcon name="i-lucide-rotate-ccw" class="size-3" />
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
  </UCard>
</template>
