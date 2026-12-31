<script setup lang="ts">
import { computed, ref } from 'vue'
import { stages as rawStages, topics as rawTopics, type StageId } from '~/data/roadmap'

const { tr, localize, isEn } = useContent()
const stages = localize(rawStages)
const topics = localize(rawTopics)

const activeId = ref<StageId>('foundation')
const active = computed(() => stages.find((stage) => stage.id === activeId.value) ?? stages[0]!)
const activeTopics = computed(() => topics.filter((topic) => topic.stage === activeId.value))
const toggleItems = computed(() => stages.map((stage) => ({ label: stage.name, value: stage.id })))

function stageFor(value: unknown) {
  return stages.find((stage) => stage.id === value)
}

function topicCount(value: unknown) {
  return topics.filter((topic) => topic.stage === value).length
}

function selectStage(value: unknown) {
  // Reka's single toggle group emits undefined when the pressed stage is clicked
  // again; keep the current stage selected instead of clearing the panel.
  if (typeof value === 'string' && stages.some((stage) => stage.id === value)) {
    activeId.value = value as StageId
  }
}

function overlayStyle(value: unknown, pressed: boolean) {
  const stage = stageFor(value)
  if (!stage) return undefined
  return {
    background: `linear-gradient(140deg, ${withAlpha(stage.color, 18)}, ${withAlpha(stage.color, 4)} 52%, transparent)`,
    boxShadow: pressed ? `inset 0 0 0 1px ${withAlpha(stage.color, 58)}` : 'none',
    opacity: pressed ? 1 : 0,
  }
}

function chipStyle(value: unknown, pressed: boolean) {
  const stage = stageFor(value)
  if (!stage) return undefined
  return {
    color: stage.color,
    borderColor: withAlpha(stage.color, pressed ? 48 : 26),
    backgroundColor: withAlpha(stage.color, pressed ? 16 : 8),
  }
}
</script>

<template>
  <section class="shell pb-20 sm:pb-24">
    <SectionHeading
      index="09.1"
      kicker="Eight stages"
      :title="tr('八个阶段，一条主线')"
      :lead="tr('先选一个阶段：看它解决什么问题、学完能做到什么，再把阶段里的主题逐个展开。阶段顺序沿用原路线图由基础到生态的推进方式，主题编号 01–21 对应原仓库的资源顺序。')"
    />

    <RevealOnScroll class="mt-10 block">
      <UToggleGroup
        :model-value="activeId"
        :items="toggleItems"
        color="neutral"
        variant="ghost"
        active-color="neutral"
        active-variant="ghost"
        :aria-label="tr('选择一个学习阶段')"
        class="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4"
        :ui="{
          item: 'relative flex h-full w-full flex-col items-stretch justify-start gap-0 overflow-hidden rounded-2xl border border-line bg-ink/50 p-0 text-left font-normal leading-normal whitespace-normal text-inherit transition-all duration-300 hover:border-white/20 hover:bg-white/[0.04] active:bg-transparent aria-pressed:border-white/25 aria-pressed:bg-white/[0.05] aria-pressed:text-white aria-pressed:hover:bg-white/[0.05] aria-pressed:hover:text-white active:aria-pressed:bg-white/[0.05]',
        }"
        @update:model-value="selectStage"
      >
        <template #default="{ item, pressed }">
          <span
            v-if="stageFor(item.value)"
            class="pointer-events-none absolute inset-0 z-0 rounded-2xl transition-opacity duration-300"
            :style="overlayStyle(item.value, pressed)"
            aria-hidden="true"
          />
          <span v-if="stageFor(item.value)" class="relative z-10 flex w-full flex-col gap-2.5 p-3.5 sm:p-4">
            <span class="flex items-start justify-between gap-2">
              <span
                class="grid size-10 place-items-center rounded-xl border transition-colors duration-300"
                :style="chipStyle(item.value, pressed)"
              >
                <UIcon :name="stageFor(item.value)?.icon" class="size-4" />
              </span>
              <span class="flex items-center gap-1.5 pt-1 font-mono text-[10px] tracking-[0.18em] text-faint">
                <UIcon v-if="pressed" name="i-lucide-check" class="size-3.5" :style="{ color: stageFor(item.value)?.color }" />
                {{ stageFor(item.value)?.index }}
              </span>
            </span>
            <span class="block">
              <span class="block font-display text-[15px] font-medium leading-tight text-white">{{ stageFor(item.value)?.name }}</span>
              <span v-if="!isEn" class="mt-1 line-clamp-2 block text-[10px] leading-snug text-faint">{{ stageFor(item.value)?.en }}</span>
            </span>
            <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint/80">
              {{ topicCount(item.value) }} {{ tr('个主题') }}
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
            <div
              class="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl"
              :style="{ backgroundColor: withAlpha(active.color, 14) }"
              aria-hidden="true"
            />
            <div
              class="absolute inset-x-0 top-0 h-px"
              :style="{ background: `linear-gradient(90deg, transparent, ${withAlpha(active.color, 70)}, transparent)` }"
              aria-hidden="true"
            />
            <div class="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
              <div class="flex shrink-0 flex-row items-center gap-4 sm:flex-col sm:items-start sm:gap-3">
                <div
                  class="grid size-20 place-items-center rounded-3xl border sm:size-24"
                  :style="{
                    borderColor: withAlpha(active.color, 35),
                    backgroundColor: withAlpha(active.color, 10),
                    boxShadow: `inset 0 0 40px ${withAlpha(active.color, 14)}`,
                  }"
                >
                  <span class="font-display text-4xl font-semibold leading-none sm:text-5xl" :style="{ color: active.color }">{{ active.index }}</span>
                </div>
                <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  <span>{{ tr('阶段') }} {{ active.index }} / 08</span>
                </div>
              </div>
              <div class="min-w-0 flex-1">
                <h3 class="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[2.1rem]">
                  {{ active.name }}
                </h3>
                <p v-if="!isEn" class="mt-2 font-mono text-[10.5px] uppercase tracking-[0.2em]" :style="{ color: active.color }">{{ active.en }}</p>
                <p class="mt-4 max-w-2xl font-display text-[17px] leading-relaxed text-white/85 sm:text-xl">{{ active.tagline }}</p>
                <div
                  class="mt-5 flex items-start gap-3 rounded-2xl border p-4"
                  :style="{ borderColor: withAlpha(active.color, 28), backgroundColor: withAlpha(active.color, 6) }"
                >
                  <UIcon name="i-lucide-target" class="mt-0.5 size-4 shrink-0" :style="{ color: active.color }" />
                  <div>
                    <p class="font-mono text-[9.5px] uppercase tracking-[0.2em]" :style="{ color: active.color }">{{ tr('学完能做到') }}</p>
                    <p class="mt-1.5 text-[13px] leading-relaxed text-white/85">{{ active.outcome }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t border-line/70 p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                {{ activeTopics.length }} {{ tr('个主题') }}
              </p>
              <p class="flex items-center gap-4 font-mono text-[10px] text-mist/80">
                <span class="flex items-center gap-1.5">
                  <span class="size-1.5 rounded-full" :style="{ backgroundColor: active.color }" />{{ tr('核心') }}
                </span>
                <span class="flex items-center gap-1.5">
                  <span class="size-1.5 rounded-full border" :style="{ borderColor: withAlpha(active.color, 55) }" />{{ tr('选学') }}
                </span>
              </p>
            </div>

            <div class="mt-4 grid gap-3" :class="activeTopics.length > 1 ? 'lg:grid-cols-2' : ''">
              <article
                v-for="topic in activeTopics"
                :key="topic.id"
                class="flex flex-col rounded-2xl border border-line/70 bg-ink/50 p-4 transition-colors duration-300 hover:border-white/20 sm:p-5"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="flex min-w-0 items-center gap-2.5">
                    <span
                      class="grid size-8 shrink-0 place-items-center rounded-lg border"
                      :style="{ color: active.color, borderColor: withAlpha(active.color, 30), backgroundColor: withAlpha(active.color, 8) }"
                    >
                      <UIcon :name="topic.icon" class="size-4" />
                    </span>
                    <div class="min-w-0">
                      <h4 class="font-display text-[15px] font-medium leading-tight text-white">{{ topic.name }}</h4>
                      <p v-if="!isEn" class="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">{{ topic.en }}</p>
                    </div>
                  </div>
                  <span class="shrink-0 font-mono text-[10px] tracking-[0.16em] text-faint/70">{{ topic.index }} / 21</span>
                </div>

                <p class="mt-3 text-[12.5px] leading-relaxed text-mist">{{ topic.summary }}</p>

                <ul class="mt-4 space-y-2">
                  <li v-for="item in topic.items" :key="item.name" class="flex items-start gap-2">
                    <span
                      class="mt-[7px] size-1.5 shrink-0 rounded-full border"
                      :style="item.core ? { backgroundColor: active.color, borderColor: active.color } : { borderColor: withAlpha(active.color, 55) }"
                    />
                    <span class="min-w-0 text-[12px] leading-relaxed">
                      <span class="font-medium" :class="item.core ? 'text-white/90' : 'text-mist'">{{ item.name }}</span>
                      <span class="text-mist/75"> · {{ item.note }}</span>
                    </span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </UCard>
      </Transition>
    </RevealOnScroll>
  </section>
</template>
