<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { ChevronRight, RotateCcw } from 'lucide-vue-next'
import { orderStates, orderTransitions } from '~/data/ddd'

const activeId = ref('confirmed')
const active = computed(() => orderStates.find((state) => state.id === activeId.value) ?? orderStates[0]!)
const outgoing = computed(() => orderTransitions.filter((t) => t.from === activeId.value))
const canCancel = computed(() => orderTransitions.some((t) => t.from === activeId.value && t.type === 'cancel'))
</script>

<template>
  <div class="panel overflow-hidden">
    <div class="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
      <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Order lifecycle</span>
      <span class="font-mono text-[9px] text-white/20">click a state</span>
    </div>

    <div class="overflow-x-auto px-4 py-6 sm:px-6">
      <div class="flex min-w-[560px] items-center">
        <template v-for="(state, i) in orderStates" :key="state.id">
          <button type="button" class="group relative flex flex-1 flex-col items-center gap-2.5" @click="activeId = state.id">
            <span class="relative">
              <Motion
                v-if="activeId === state.id"
                layout-id="state-glow"
                class="absolute -inset-2 rounded-full"
                :style="{ background: `${state.color}22`, boxShadow: `0 0 24px ${state.color}44` }"
                :transition="{ type: 'spring', stiffness: 320, damping: 30 }"
              />
              <span
                class="relative flex h-9 w-9 items-center justify-center rounded-full border font-mono text-[10px] transition-colors duration-300"
                :class="activeId === state.id ? 'border-transparent text-void' : 'border-white/15 text-white/40 group-hover:border-white/35'"
                :style="activeId === state.id ? { background: state.color } : undefined"
              >
                {{ i + 1 }}
              </span>
            </span>
            <span class="text-center">
              <span class="block text-[11.5px] transition-colors duration-300" :class="activeId === state.id ? 'text-white' : 'text-white/40'">{{ state.label }}</span>
              <span class="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.12em]" :class="activeId === state.id ? 'text-white/45' : 'text-white/20'">{{ state.en }}</span>
            </span>
          </button>
          <ChevronRight v-if="i < orderStates.length - 1" class="mb-7 h-3.5 w-3.5 shrink-0 text-white/15" />
        </template>
      </div>
    </div>

    <div class="border-t border-white/[0.07] bg-white/[0.015] p-5 sm:p-6">
      <AnimatePresence mode="wait">
        <Motion
          :key="active.id"
          :initial="{ opacity: 0, y: 8 }"
          :animate="{ opacity: 1, y: 0 }"
          :exit="{ opacity: 0, y: -6 }"
          :transition="{ duration: 0.25 }"
        >
          <div class="flex flex-wrap items-center gap-3">
            <span class="font-display text-lg text-white">{{ active.label }}</span>
            <span class="h-3 w-px bg-white/15" />
            <span class="font-mono text-[9px] uppercase tracking-[0.16em]" :style="{ color: active.color }">{{ active.en }}</span>
            <span v-if="canCancel" class="ml-auto inline-flex items-center gap-1.5 rounded-full border border-rose/20 bg-rose/[0.06] px-2.5 py-1 font-mono text-[9px] text-rose/70">
              <RotateCcw class="h-3 w-3" /> 允许取消
            </span>
          </div>
          <p class="mt-3 text-[12.5px] leading-relaxed text-white/50">{{ active.guard }}</p>

          <div class="mt-4 flex flex-wrap items-center gap-2">
            <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">next</span>
            <template v-if="outgoing.length">
              <span
                v-for="t in outgoing"
                :key="`${t.from}-${t.to}`"
                class="rounded-md border px-2 py-1 font-mono text-[10px]"
                :class="t.type === 'cancel' ? 'border-rose/20 bg-rose/[0.05] text-rose/60' : 'border-lime/20 bg-lime/[0.05] text-lime/70'"
              >
                {{ t.event }} → {{ t.to }}
              </span>
            </template>
            <span v-else class="font-mono text-[10px] text-white/25">终态 · 只读</span>
          </div>
        </Motion>
      </AnimatePresence>
    </div>
  </div>
</template>
