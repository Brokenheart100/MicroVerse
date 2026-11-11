<script setup lang="ts">
import { Check, Play, RotateCcw, X } from 'lucide-vue-next'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { pipelineStages } from '~/data/cqrs'

type PlayerState = 'idle' | 'running' | 'done' | 'failed'

const root = ref<HTMLElement | null>(null)
const state = ref<PlayerState>('idle')
const current = ref(-1)
const injectFailure = ref(false)

let timers: ReturnType<typeof setTimeout>[] = []
let observer: IntersectionObserver | null = null

const total = pipelineStages.length

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function reset() {
  clearTimers()
  state.value = 'idle'
  current.value = -1
}

function run() {
  clearTimers()
  state.value = 'running'
  current.value = -1

  pipelineStages.forEach((stage, index) => {
    const timer = setTimeout(() => {
      if (state.value !== 'running') return

      if (injectFailure.value && stage.id === 'validation') {
        current.value = index
        state.value = 'failed'
        return
      }

      current.value = index
      if (index === total - 1) state.value = 'done'
    }, index * 480 + 240)

    timers.push(timer)
  })
}

function statusOf(index: number): 'pending' | 'active' | 'passed' | 'failed' {
  if (state.value === 'failed' && current.value === index) return 'failed'
  if (state.value === 'done') return 'passed'
  if (index < current.value) return 'passed'
  if (index === current.value && state.value === 'running') return 'active'
  return 'pending'
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting) && state.value === 'idle') {
        run()
        observer?.disconnect()
      }
    },
    { threshold: 0.35 },
  )
  if (root.value) observer.observe(root.value)
})

onBeforeUnmount(() => {
  clearTimers()
  observer?.disconnect()
})
</script>

<template>
  <div ref="root" class="panel relative overflow-hidden">
    <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ion/60 to-transparent" />

    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-6">
      <div class="flex items-center gap-3">
        <span class="relative flex size-2.5">
          <span class="absolute inline-flex size-full animate-ping rounded-full bg-aqua/60" />
          <span class="relative inline-flex size-2.5 rounded-full bg-aqua" />
        </span>
        <div>
          <p class="font-mono text-[10px] uppercase tracking-[0.28em] text-faint">wolverine pipeline</p>
          <p class="text-sm font-medium text-mist">一个命令的完整旅程</p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="chip transition-colors"
          :class="injectFailure
            ? 'border-rose/50 bg-rose/10 text-rose'
            : 'text-faint hover:border-white/20 hover:text-mist'"
          :aria-pressed="injectFailure"
          @click="injectFailure = !injectFailure; reset()"
        >
          注入校验失败
        </button>
        <button
          v-if="state === 'idle'"
          type="button"
          class="inline-flex items-center gap-2 rounded-full bg-ion px-4 py-2 text-xs font-semibold text-white transition hover:bg-ion-soft"
          @click="run"
        >
          <Play class="size-3.5" />
          发送命令
        </button>
        <button
          v-else
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs font-medium text-mist transition hover:border-white/25 hover:text-white"
          @click="run"
        >
          <RotateCcw class="size-3.5" />
          重放
        </button>
      </div>
    </header>

    <div class="border-b border-line/60 bg-ink/40 px-5 py-3 font-mono text-[11px] text-faint sm:px-6">
      <span class="text-ion-soft">POST</span>
      <span class="text-mist"> /api/orders</span>
      <span class="mx-2 text-line">·</span>
      <span>PlaceOrderCommand</span>
      <span class="mx-2 text-line">·</span>
      <span>3 lines</span>
      <span class="mx-2 text-line">·</span>
      <span>idempotency 8f2c…</span>
    </div>

    <ol class="relative px-3 py-3 sm:px-5">
      <li
        v-for="(stage, index) in pipelineStages"
        :key="stage.id"
        class="group relative flex gap-4 rounded-xl px-2 py-2.5 transition-colors duration-300 sm:px-3"
        :class="{
          'bg-ion/[0.07]': statusOf(index) === 'active',
          'bg-rose/[0.06]': statusOf(index) === 'failed',
        }"
      >
        <div class="relative flex w-6 shrink-0 justify-center">
          <span
            v-if="index < total - 1"
            class="absolute top-6 h-[calc(100%+2px)] w-px transition-colors duration-300"
            :class="statusOf(index) === 'passed' ? 'bg-aqua/40' : 'bg-line/70'"
          />
          <span
            class="relative z-10 mt-0.5 grid size-5 place-items-center rounded-full border font-mono text-[9px] transition-all duration-300"
            :class="{
              'border-aqua/60 bg-aqua/15 text-aqua': statusOf(index) === 'passed',
              'border-ion bg-ion text-white shadow-[0_0_18px_rgba(124,92,255,0.65)]': statusOf(index) === 'active',
              'border-rose bg-rose/20 text-rose': statusOf(index) === 'failed',
              'border-line bg-ink text-faint': statusOf(index) === 'pending',
            }"
          >
            <Check v-if="statusOf(index) === 'passed'" class="size-3" />
            <X v-else-if="statusOf(index) === 'failed'" class="size-3" />
            <template v-else>{{ String(index + 1).padStart(2, '0') }}</template>
          </span>
        </div>

        <div class="min-w-0 flex-1 pb-0.5">
          <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span
              class="font-mono text-[12px] transition-colors duration-300"
              :class="statusOf(index) === 'active' ? 'text-white' : statusOf(index) === 'failed' ? 'text-rose' : 'text-mist'"
            >
              {{ stage.label }}
            </span>
            <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-faint/70">{{ stage.en }}</span>
          </div>
          <p class="mt-0.5 text-[12px] leading-relaxed text-faint">{{ stage.detail }}</p>
        </div>

        <span
          v-if="statusOf(index) === 'active'"
          class="mt-1 hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-ion-soft sm:block"
        >
          running
        </span>
      </li>
    </ol>

    <div class="border-t border-line/70 px-5 py-4 sm:px-6">
      <Transition
        mode="out-in"
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-y-1 opacity-0"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0"
      >
        <div v-if="state === 'done'" key="done" class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="grid size-8 place-items-center rounded-full border border-aqua/40 bg-aqua/10 text-aqua">
              <Check class="size-4" />
            </span>
            <div>
              <p class="font-mono text-xs text-aqua">201 Created</p>
              <p class="text-[11px] text-faint">OrderId = ord_01HQ7K2M4X · Total = ¥ 1,284.00</p>
            </div>
          </div>
          <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">transaction committed</p>
        </div>

        <div v-else-if="state === 'failed'" key="failed" class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="grid size-8 place-items-center rounded-full border border-rose/40 bg-rose/10 text-rose">
              <X class="size-4" />
            </span>
            <div>
              <p class="font-mono text-xs text-rose">400 Bad Request</p>
              <p class="text-[11px] text-faint">Lines[0].Quantity — 数量必须大于 0；FluentValidation 在中间件阶段短路。</p>
            </div>
          </div>
          <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">no transaction opened</p>
        </div>

        <div v-else key="idle" class="flex flex-wrap items-center justify-between gap-3">
          <p class="text-[11px] text-faint">
            <template v-if="state === 'running'">命令正沿编译期调用链传递，中间件依次执行…</template>
            <template v-else>点击发送，观察 Wolverine 如何把一个 HTTP 请求变成领域事务。</template>
          </p>
          <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{{ total }} stages · 1 transaction</p>
        </div>
      </Transition>
    </div>
  </div>
</template>
