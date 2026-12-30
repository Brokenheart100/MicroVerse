<script setup lang="ts">
import { computed, ref } from 'vue'
import { principleChain as rawChain, principles as rawPrinciples } from '~/data/solid'
import type { PrincipleId } from '~/data/solid'

const { tr, localize, isEn } = useContent()
const principles = localize(rawPrinciples)
const chain = localize(rawChain)

const activeId = ref<PrincipleId>('srp')
const active = computed(() => principles.find((p) => p.id === activeId.value) ?? principles[0]!)
const toggleItems = computed(() => principles.map((p) => ({ label: p.name, value: p.id })))

function selectPrinciple(value: unknown) {
  // Reka's single toggle group emits undefined when the pressed card is clicked again;
  // keep the current principle selected instead of clearing the panel.
  if (typeof value === 'string' && principles.some((p) => p.id === value)) {
    activeId.value = value as PrincipleId
  }
}

function principleFor(value: unknown) {
  return principles.find((p) => p.id === value)
}

function overlayStyle(value: unknown, pressed: boolean) {
  const p = principleFor(value)
  if (!p) return undefined
  return {
    background: `linear-gradient(140deg, ${withAlpha(p.color, 18)}, ${withAlpha(p.color, 4)} 52%, transparent)`,
    boxShadow: pressed ? `inset 0 0 0 1px ${withAlpha(p.color, 58)}` : 'none',
    opacity: pressed ? 1 : 0,
  }
}

function chipStyle(value: unknown, pressed: boolean) {
  const p = principleFor(value)
  if (!p) return undefined
  return {
    color: p.color,
    borderColor: withAlpha(p.color, pressed ? 48 : 26),
    backgroundColor: withAlpha(p.color, pressed ? 16 : 8),
  }
}
</script>

<template>
  <section class="shell pb-20 sm:pb-24">
    <SectionHeading
      index="08.1"
      kicker="Five principles"
      :title="tr('五条原则，一条因果链')"
      :lead="tr('SOLID 不是五张并列的清单。先选一条原则：看它在 PR 里怎么自检、在 Ordering 里落在哪个文件、把哪一类变化挡在门外；再顺着底部的关系链，看它们如何接力。')"
    />

    <RevealOnScroll class="mt-10 block">
      <UToggleGroup
        :model-value="activeId"
        :items="toggleItems"
        color="neutral"
        variant="ghost"
        active-color="neutral"
        active-variant="ghost"
        :aria-label="tr('选择一条 SOLID 原则')"
        class="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
        :ui="{
          item: 'relative flex h-full w-full flex-col items-stretch justify-start gap-0 overflow-hidden rounded-2xl border border-line bg-ink/50 p-0 text-left font-normal leading-normal whitespace-normal text-inherit transition-all duration-300 hover:border-white/20 hover:bg-white/[0.04] active:bg-transparent aria-pressed:border-white/25 aria-pressed:bg-white/[0.05] aria-pressed:text-white aria-pressed:hover:bg-white/[0.05] aria-pressed:hover:text-white active:aria-pressed:bg-white/[0.05]',
        }"
        @update:model-value="selectPrinciple"
      >
        <template #default="{ item, pressed }">
          <span
            v-if="principleFor(item.value)"
            class="pointer-events-none absolute inset-0 z-0 rounded-2xl transition-opacity duration-300"
            :style="overlayStyle(item.value, pressed)"
            aria-hidden="true"
          />
          <span v-if="principleFor(item.value)" class="relative z-10 flex w-full flex-col gap-2.5 p-3.5 sm:p-4">
            <span class="flex items-start justify-between gap-2">
              <span
                class="grid size-10 place-items-center rounded-xl border font-display text-[1.45rem] font-semibold leading-none transition-colors duration-300"
                :style="chipStyle(item.value, pressed)"
              >{{ principleFor(item.value)?.letter }}</span>
              <span class="flex items-center gap-1.5 pt-1 font-mono text-[10px] tracking-[0.18em] text-faint">
                <UIcon v-if="pressed" name="i-lucide-check" class="size-3.5" :style="{ color: principleFor(item.value)?.color }" />
                {{ principleFor(item.value)?.index }}
              </span>
            </span>
            <span class="block">
              <span class="block font-display text-[15px] font-medium leading-tight text-white">{{ principleFor(item.value)?.name }}</span>
              <span v-if="!isEn" class="mt-1 line-clamp-2 block text-[10px] leading-snug text-faint">{{ principleFor(item.value)?.en }}</span>
            </span>
          </span>
        </template>
      </UToggleGroup>
    </RevealOnScroll>

    <RevealOnScroll class="mt-6 block">
      <Transition
        mode="out-in"
        enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
        enter-from-class="opacity-0 translate-y-2"
        leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
        leave-to-class="opacity-0 -translate-y-1"
      >
        <UCard :key="active.id" class="overflow-hidden" :ui="{ body: 'p-0 sm:p-0' }">
          <div class="relative overflow-hidden p-6 sm:p-8">
            <div class="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl" :style="{ backgroundColor: withAlpha(active.color, 14) }" aria-hidden="true" />
            <div class="absolute inset-x-0 top-0 h-px" :style="{ background: `linear-gradient(90deg, transparent, ${withAlpha(active.color, 70)}, transparent)` }" aria-hidden="true" />
            <div class="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
              <div class="flex shrink-0 flex-row items-center gap-4 sm:flex-col sm:items-start sm:gap-3">
                <div
                  class="grid size-20 place-items-center rounded-3xl border sm:size-28"
                  :style="{ borderColor: withAlpha(active.color, 35), backgroundColor: withAlpha(active.color, 10), boxShadow: `inset 0 0 40px ${withAlpha(active.color, 14)}` }"
                >
                  <span class="font-display text-6xl font-semibold leading-none sm:text-7xl" :style="{ color: active.color }">{{ active.letter }}</span>
                </div>
                <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  <span>{{ tr('原则') }} {{ active.index }} / 05</span>
                </div>
              </div>
              <div class="min-w-0 flex-1">
                <h3 class="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[2.1rem]">
                  {{ active.name }}
                </h3>
                <p v-if="!isEn" class="mt-2 font-mono text-[10.5px] uppercase tracking-[0.2em]" :style="{ color: active.color }">{{ active.en }}</p>
                <p class="mt-4 max-w-2xl font-display text-[17px] leading-relaxed text-white/85 sm:text-xl">{{ active.tagline }}</p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 border-t border-line/70 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
            <div class="flex min-w-0 flex-col gap-6 p-6 sm:p-8">
              <div class="rounded-2xl border-l-2 p-4 sm:p-5" :style="{ borderLeftColor: active.color, backgroundColor: withAlpha(active.color, 5) }">
                <p class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]" :style="{ color: active.color }">
                  <UIcon name="i-lucide-message-square-quote" class="size-3.5" />
                  {{ tr('PR 自检问题') }}
                </p>
                <p class="mt-2.5 font-display text-[17px] leading-relaxed text-white sm:text-lg">{{ active.question }}</p>
              </div>

              <div>
                <div class="flex items-center gap-2">
                  <span class="grid size-6 place-items-center rounded-lg bg-rose/10 text-rose"><UIcon name="i-lucide-circle-x" class="size-3.5" /></span>
                  <h4 class="font-mono text-[10px] uppercase tracking-[0.2em] text-rose">{{ tr('症状 · 违反时的样子') }}</h4>
                </div>
                <ul class="mt-3 space-y-2.5">
                  <li v-for="(item, i) in active.smell" :key="i" class="flex items-start gap-2.5 text-[13px] leading-relaxed text-mist sm:text-[13.5px]">
                    <span class="mt-[7px] size-1.5 shrink-0 rounded-full bg-rose/70" />
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </div>

              <div>
                <div class="flex items-center gap-2">
                  <span class="grid size-6 place-items-center rounded-lg bg-lime/10 text-lime"><UIcon name="i-lucide-wrench" class="size-3.5" /></span>
                  <h4 class="font-mono text-[10px] uppercase tracking-[0.2em] text-lime">{{ tr('改法 · 最小重构动作') }}</h4>
                </div>
                <ul class="mt-3 space-y-2.5">
                  <li v-for="(item, i) in active.refactor" :key="i" class="flex items-start gap-2.5 text-[13px] leading-relaxed text-mist sm:text-[13.5px]">
                    <UIcon name="i-lucide-corner-down-right" class="mt-0.5 size-3.5 shrink-0 text-lime" />
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </div>

              <div class="rounded-2xl border border-line/70 bg-panel/50 p-4 sm:p-5">
                <p class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]" :style="{ color: active.color }">
                  <UIcon name="i-lucide-git-branch" class="size-3.5" />
                  {{ tr('落在 Ordering') }}
                </p>
                <p class="mt-2.5 text-[13px] leading-relaxed text-mist sm:text-[13.5px]">{{ active.ordering }}</p>
              </div>
            </div>

            <div class="flex min-w-0 flex-col gap-4 border-t border-line/70 bg-panel/30 p-5 sm:p-6 lg:border-l lg:border-t-0">
              <div class="flex items-center justify-between gap-3">
                <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{{ tr('教学切片') }} · C#</p>
                <span class="font-mono text-[10px] text-faint/70">/code · Ordering</span>
              </div>
              <CodeBlock :code="active.code" :filename="active.filename" :max-height="420" />
              <div class="mt-auto flex items-start gap-3 rounded-2xl border p-4" :style="{ borderColor: withAlpha(active.color, 28), backgroundColor: withAlpha(active.color, 6) }">
                <UIcon name="i-lucide-lightbulb" class="mt-0.5 size-4 shrink-0" :style="{ color: active.color }" />
                <div>
                  <p class="font-mono text-[9.5px] uppercase tracking-[0.2em]" :style="{ color: active.color }">{{ tr('记住这一句') }}</p>
                  <p class="mt-1.5 text-[13px] leading-relaxed text-white/85">{{ active.takeaway }}</p>
                </div>
              </div>
            </div>
          </div>
        </UCard>
      </Transition>
    </RevealOnScroll>

    <div class="mt-10">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="kicker">{{ tr('关系链') }}</p>
          <p class="mt-2 text-sm leading-relaxed text-mist">{{ tr('五条原则不是并列的清单，而是一条从划界到定方向的施工顺序。') }}</p>
        </div>
        <p class="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">SRP → OCP → LSP / ISP → DIP</p>
      </div>
      <ol class="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <li v-for="(link, i) in chain" :key="link.id" class="h-full">
          <div class="flex h-full flex-col rounded-2xl border border-line/70 bg-ink/50 p-4 transition-colors duration-300 hover:border-white/20">
            <div class="flex items-center justify-between gap-2">
              <span
                class="grid size-8 place-items-center rounded-lg border font-display text-base font-semibold"
                :style="{ color: link.color, borderColor: withAlpha(link.color, 35), backgroundColor: withAlpha(link.color, 9) }"
              >{{ link.letter }}</span>
              <span class="font-mono text-[10px] tracking-[0.18em] text-faint">
                {{ String(i + 1).padStart(2, '0') }}
                <UIcon v-if="i < chain.length - 1" name="i-lucide-arrow-right" class="ml-1 inline size-3 text-faint/60" />
              </span>
            </div>
            <h4 class="mt-3 font-display text-[15px] font-medium leading-snug text-white">{{ link.role }}</h4>
            <p class="mt-2 text-[12px] leading-relaxed text-mist">{{ link.note }}</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
