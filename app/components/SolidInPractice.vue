<script setup lang="ts">
import { computed, ref } from 'vue'
import { changeScenarios as rawScenarios, principles as rawPrinciples } from '~/data/solid'
import type { ChangeScenarioId, PrincipleId, ScenarioStepMode } from '~/data/solid'

const { tr, localize, isEn } = useContent()
const scenarios = localize(rawScenarios)
const principles = localize(rawPrinciples)

const activeId = ref<ChangeScenarioId>('payment')
const active = computed(() => scenarios.find((s) => s.id === activeId.value) ?? scenarios[0]!)
const activeIndex = computed(() => Math.max(scenarios.findIndex((s) => s.id === active.value.id), 0))
const toggleItems = computed(() => scenarios.map((s) => ({ label: s.label, value: s.id })))

const principleById = computed(() => {
  const map = {} as Record<PrincipleId, (typeof principles)[number]>
  for (const p of principles) map[p.id] = p
  return map
})

function selectScenario(value: unknown) {
  // A single toggle group emits undefined when the active item is clicked again;
  // keep the current scenario selected instead of collapsing the panel.
  if (typeof value === 'string' && scenarios.some((s) => s.id === value)) {
    activeId.value = value as ChangeScenarioId
  }
}

function scenarioFor(value: unknown) {
  return scenarios.find((s) => s.id === value)
}

function colorOf(id: PrincipleId) {
  return principleById.value[id]?.color ?? 'var(--nx-slate)'
}

function principleTag(id: PrincipleId) {
  const p = principleById.value[id]
  return p ? `${id.toUpperCase()} · ${p.name}` : id.toUpperCase()
}

function modeLabel(mode: ScenarioStepMode) {
  return mode === 'change' ? tr('要改') : tr('受保护')
}

function toggleIconStyle(value: unknown, pressed: boolean) {
  const s = scenarioFor(value)
  if (!s) return undefined
  return {
    color: s.color,
    borderColor: withAlpha(s.color, pressed ? 48 : 24),
    backgroundColor: withAlpha(s.color, pressed ? 16 : 7),
  }
}
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="08.2"
        kicker="Change in practice"
        :title="tr('四类变化，各自只惊动一处')"
        :lead="tr('选一类真实的变化：从产品语言里的请求出发，看它按什么顺序经过原则与文件——哪些代码必须改、哪些被契约保护、最后在哪里交给别的纪律。')"
      />

      <RevealOnScroll class="mt-10 block">
        <UToggleGroup
          :model-value="activeId"
          :items="toggleItems"
          color="neutral"
          variant="ghost"
          active-color="neutral"
          active-variant="ghost"
          :aria-label="tr('选择一个变化场景')"
          class="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
          :ui="{
            item: 'relative flex h-full w-full items-center justify-start gap-0 overflow-hidden rounded-2xl border border-line bg-ink/50 p-0 text-left font-normal leading-normal whitespace-normal text-inherit transition-all duration-300 hover:border-white/20 hover:bg-white/[0.04] active:bg-transparent aria-pressed:border-white/25 aria-pressed:bg-white/[0.06] aria-pressed:text-white aria-pressed:hover:bg-white/[0.06] aria-pressed:hover:text-white active:aria-pressed:bg-white/[0.06]',
          }"
          @update:model-value="selectScenario"
        >
          <template #default="{ item, pressed }">
            <span v-if="scenarioFor(item.value)" class="relative flex w-full items-center gap-3 px-3.5 py-3 sm:px-4">
              <span
                class="grid size-9 shrink-0 place-items-center rounded-xl border transition-colors duration-300"
                :style="toggleIconStyle(item.value, pressed)"
              >
                <UIcon :name="scenarioFor(item.value)?.icon" class="size-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-display text-[14px] font-medium leading-tight text-white">{{ scenarioFor(item.value)?.label }}</span>
                <span v-if="!isEn" class="mt-1 block truncate font-mono text-[9px] uppercase tracking-[0.14em] text-faint">{{ scenarioFor(item.value)?.en }}</span>
              </span>
              <span
                class="absolute inset-x-3 bottom-0 h-[2px] rounded-full transition-opacity duration-300"
                :style="{ background: scenarioFor(item.value)?.color, opacity: pressed ? 1 : 0 }"
                aria-hidden="true"
              />
            </span>
          </template>
        </UToggleGroup>
      </RevealOnScroll>

      <RevealOnScroll class="mt-5 block">
        <Transition
          mode="out-in"
          enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
          enter-from-class="opacity-0 translate-y-2"
          leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
          leave-to-class="opacity-0 -translate-y-1"
        >
          <UCard :key="active.id" class="overflow-hidden" :ui="{ body: 'p-0 sm:p-0' }">
            <div class="relative overflow-hidden p-5 sm:p-7">
              <div class="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full blur-3xl" :style="{ backgroundColor: withAlpha(active.color, 16) }" aria-hidden="true" />
              <div class="absolute inset-x-0 top-0 h-px" :style="{ background: `linear-gradient(90deg, transparent, ${withAlpha(active.color, 70)}, transparent)` }" aria-hidden="true" />
              <div class="relative">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5">
                    <span class="grid size-9 place-items-center rounded-xl border" :style="{ color: active.color, borderColor: withAlpha(active.color, 38), backgroundColor: withAlpha(active.color, 10) }">
                      <UIcon :name="active.icon" class="size-[18px]" />
                    </span>
                    <span class="font-mono text-[10px] uppercase tracking-[0.2em]" :style="{ color: active.color }">
                      {{ tr('变化请求') }} · {{ String(activeIndex + 1).padStart(2, '0') }} / 04
                    </span>
                  </div>
                  <span v-if="!isEn" class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{{ active.en }}</span>
                </div>
                <blockquote class="mt-5 max-w-3xl font-display text-xl font-medium leading-relaxed tracking-[-0.01em] text-white sm:text-2xl">
                  “{{ active.request }}”
                </blockquote>
                <p class="mt-4 max-w-3xl text-[13.5px] leading-relaxed text-mist">{{ active.summary }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-6 border-t border-line/70 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-8">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{{ tr('变更路径') }}</p>
                  <div class="flex flex-wrap items-center gap-3 font-mono text-[9.5px] text-faint">
                    <span class="inline-flex items-center gap-1"><UIcon name="i-lucide-pencil-line" class="size-3" />{{ tr('要改') }}</span>
                    <span class="inline-flex items-center gap-1"><UIcon name="i-lucide-shield-check" class="size-3" />{{ tr('受保护') }}</span>
                  </div>
                </div>
                <ol class="mt-4">
                  <li v-for="(step, i) in active.steps" :key="`${active.id}-${i}`" class="relative flex gap-3.5 pb-6 last:pb-0 sm:gap-4">
                    <span
                      v-if="i < active.steps.length - 1"
                      aria-hidden="true"
                      class="absolute left-[17px] top-10 -bottom-1 w-px"
                      :style="{ background: `linear-gradient(to bottom, ${withAlpha(colorOf(step.principleId), 45)}, ${withAlpha(colorOf(step.principleId), 6)})` }"
                    />
                    <span
                      class="relative z-10 grid size-9 shrink-0 place-items-center rounded-full border font-display text-base font-semibold"
                      :style="{ color: colorOf(step.principleId), borderColor: withAlpha(colorOf(step.principleId), 42), backgroundColor: withAlpha(colorOf(step.principleId), 10) }"
                    >{{ principleById[step.principleId]?.letter }}</span>
                    <div class="min-w-0 flex-1 pt-0.5">
                      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <span class="font-mono text-[10px] uppercase tracking-[0.16em]" :style="{ color: colorOf(step.principleId) }">{{ principleTag(step.principleId) }}</span>
                        <span
                          class="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] tracking-[0.08em]"
                          :class="step.mode === 'change' ? 'font-medium' : 'border-line/80 bg-white/[0.03] text-faint'"
                          :style="step.mode === 'change' ? { color: colorOf(step.principleId), borderColor: withAlpha(colorOf(step.principleId), 45), backgroundColor: withAlpha(colorOf(step.principleId), 12) } : undefined"
                        >
                          <UIcon :name="step.mode === 'change' ? 'i-lucide-pencil-line' : 'i-lucide-shield-check'" class="size-3" />
                          {{ modeLabel(step.mode) }}
                        </span>
                      </div>
                      <h3 class="mt-1.5 font-display text-[15px] font-medium leading-snug text-white sm:text-base">{{ step.title }}</h3>
                      <p class="mt-1.5 text-[12.5px] leading-relaxed text-mist sm:text-[13px]">{{ step.detail }}</p>
                      <p class="mt-2 flex items-start gap-1.5 font-mono text-[10px] leading-relaxed text-faint">
                        <UIcon name="i-lucide-file-code" class="mt-0.5 size-3.5 shrink-0" />
                        <span class="break-all">{{ step.artifact }}</span>
                      </p>
                    </div>
                  </li>
                </ol>
              </div>

              <div class="flex min-w-0 flex-col gap-3">
                <div class="rounded-2xl border p-4" :style="{ borderColor: withAlpha(active.color, 32), backgroundColor: withAlpha(active.color, 6) }">
                  <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em]" :style="{ color: active.color }">
                    <UIcon name="i-lucide-pencil-line" class="size-3.5" />{{ tr('改动落点') }}
                  </p>
                  <p class="mt-2 text-[12.5px] leading-relaxed text-white/85">{{ active.landing }}</p>
                </div>

                <div class="rounded-2xl border border-line/70 bg-panel/40 p-4">
                  <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">
                    <UIcon name="i-lucide-shield-check" class="size-3.5 text-lime" />{{ tr('保持不动') }}
                    <span class="text-faint/60">· {{ active.untouched.length }}</span>
                  </p>
                  <div class="mt-2.5 flex flex-wrap gap-1.5">
                    <span v-for="item in active.untouched" :key="item" class="rounded-lg border border-line/70 bg-ink/60 px-2 py-1 font-mono text-[10px] leading-none text-mist">{{ item }}</span>
                  </div>
                </div>

                <div class="rounded-2xl border border-dashed border-line bg-transparent p-4">
                  <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">
                    <UIcon name="i-lucide-compass" class="size-3.5 text-ion-soft" />{{ tr('SOLID 止步于此') }}
                  </p>
                  <p class="mt-2 text-[12.5px] leading-relaxed text-mist">{{ active.boundary }}</p>
                </div>
              </div>
            </div>
          </UCard>
        </Transition>
      </RevealOnScroll>

      <SolidRelay />
      <SolidBoundaries />
    </div>
  </section>
</template>
