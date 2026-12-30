<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { orderStates as rawOrderStates, orderTransitions as rawOrderTransitions } from '~/data/ddd'

const { tr, localize } = useContent()
const orderStates = localize(rawOrderStates)
const orderTransitions = localize(rawOrderTransitions)

const activeId = ref('confirmed')
const active = computed(() => orderStates.find((state) => state.id === activeId.value) ?? orderStates[0]!)
const outgoing = computed(() => orderTransitions.filter((t) => t.from === activeId.value))
const canCancel = computed(() => orderTransitions.some((t) => t.from === activeId.value && t.type === 'cancel'))
</script>

<template>
  <UCard :ui="{ body: 'p-0 sm:p-0' }">
    <div class="flex items-center justify-between border-b border-line px-5 py-3.5">
      <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">Order lifecycle</span>
      <span class="font-mono text-[9px] text-faint">click a state</span>
    </div>

    <div class="overflow-x-auto px-4 py-6 sm:px-6">
      <div class="flex min-w-[560px] items-center">
        <template v-for="(state, i) in orderStates" :key="state.id">
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            class="group relative flex flex-1 flex-col items-center gap-2.5 rounded-none bg-transparent p-0 text-center font-normal leading-normal hover:bg-transparent active:bg-transparent"
            :aria-pressed="activeId === state.id"
            @click="activeId = state.id"
          >
            <span class="relative">
              <Motion
                v-if="activeId === state.id"
                layout-id="state-glow"
                class="absolute -inset-2 rounded-full"
                :style="{ background: withAlpha(state.color, 13), boxShadow: `0 0 24px ${withAlpha(state.color, 27)}` }"
                :transition="{ type: 'spring', stiffness: 320, damping: 30 }"
              />
              <span
                class="relative flex h-9 w-9 items-center justify-center rounded-full border font-mono text-[10px] transition-colors duration-300"
                :class="activeId === state.id ? 'border-transparent text-ink' : 'border-white/25 text-mist group-hover:border-white/45 group-hover:text-white'"
                :style="activeId === state.id ? { background: state.color } : undefined"
              >
                {{ i + 1 }}
              </span>
            </span>
            <span class="text-center">
              <span class="block text-[11.5px] transition-colors duration-300" :class="activeId === state.id ? 'text-white' : 'text-mist'">{{ state.label }}</span>
              <span class="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.12em]" :class="activeId === state.id ? 'text-mist' : 'text-faint'">{{ state.en }}</span>
            </span>
          </UButton>
          <UIcon v-if="i < orderStates.length - 1" name="i-lucide-chevron-right" class="mb-7 size-3.5 shrink-0 text-faint" />
        </template>
      </div>
    </div>

    <div class="border-t border-line bg-white/[0.025] p-5 sm:p-6">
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
            <span class="h-3 w-px bg-line" />
            <span class="font-mono text-[9px] uppercase tracking-[0.16em]" :style="{ color: active.color }">{{ active.en }}</span>
            <UBadge
              v-if="canCancel"
              color="error"
              variant="subtle"
              leading-icon="i-lucide-rotate-ccw"
              :label="tr('允许取消')"
              class="ml-auto gap-1.5 rounded-full border border-rose/20 bg-rose/[0.06] px-2.5 py-1 font-mono text-[9px] font-normal leading-normal tracking-normal text-rose ring-0"
            />
          </div>
          <p class="mt-3 text-[12.5px] leading-relaxed text-mist">{{ active.guard }}</p>

          <div class="mt-4 flex flex-wrap items-center gap-2">
            <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">next</span>
            <template v-if="outgoing.length">
              <UBadge
                v-for="t in outgoing"
                :key="`${t.from}-${t.to}`"
                :color="t.type === 'cancel' ? 'error' : 'success'"
                variant="subtle"
                class="rounded-md border px-2 py-1 font-mono text-[10px] font-normal normal-case leading-normal tracking-normal ring-0"
                :class="t.type === 'cancel' ? 'border-rose/20 bg-rose/[0.05] text-rose' : 'border-lime/20 bg-lime/[0.05] text-lime'"
              >{{ t.event }} → {{ t.to }}</UBadge>
            </template>
            <span v-else class="font-mono text-[10px] text-mist">{{ tr('终态 · 只读') }}</span>
          </div>
        </Motion>
      </AnimatePresence>
    </div>
  </UCard>
</template>
