<script setup lang="ts">
import { computed, ref } from 'vue'
import { categories as rawCategories, stackItems as rawStackItems, type StackCategory } from '~/data/stack'

type FilterValue = 'all' | StackCategory

const { tr, localize } = useContent()
const categories = localize(rawCategories)
const stackItems = localize(rawStackItems)

const filter = ref<FilterValue>('all')

const filtered = computed(() =>
  filter.value === 'all' ? stackItems : stackItems.filter((item) => item.category === filter.value),
)

const categoryById = computed(() =>
  Object.fromEntries(categories.map((category) => [category.id, category])),
)

function countOf(id: StackCategory) {
  return stackItems.filter((item) => item.category === id).length
}

const filterItems = computed<{ label: string; value: FilterValue }[]>(() => [
  { label: tr('全部'), value: 'all' },
  ...categories.map((category) => ({ label: category.label, value: category.id })),
])

function setFilter(value: unknown) {
  // Reka's single toggle group emits undefined when the pressed item is clicked
  // again; keep the current filter selected instead of clearing it.
  if (value === 'all' || (typeof value === 'string' && value in categoryById.value)) {
    filter.value = value as FilterValue
  }
}

function colorOf(category: StackCategory) {
  return categoryById.value[category]?.color ?? 'var(--nx-slate)'
}

function hoverGradient(category: StackCategory) {
  return 'linear-gradient(90deg, transparent, ' + withAlpha(colorOf(category), 53) + ', transparent)'
}

function dotColor(value: unknown) {
  return typeof value === 'string' ? categoryById.value[value]?.color : undefined
}

function countFor(value: unknown) {
  if (value === 'all') return stackItems.length
  return typeof value === 'string' && value in categoryById.value ? countOf(value as StackCategory) : 0
}
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <div class="flex flex-wrap items-center justify-between gap-4">
        <UToggleGroup
          :model-value="filter"
          :items="filterItems"
          color="neutral"
          variant="ghost"
          active-color="neutral"
          active-variant="ghost"
          size="sm"
          :aria-label="tr('按分类筛选技术选型')"
          class="flex flex-wrap gap-2"
          :ui="{
            item: 'gap-0 rounded-full border border-line bg-transparent px-3.5 py-1.5 text-[12px] font-normal text-mist transition-all hover:border-white/20 hover:bg-transparent hover:text-white active:bg-transparent aria-pressed:border-white/25 aria-pressed:bg-white/10! aria-pressed:text-white aria-pressed:hover:border-white/25 aria-pressed:hover:bg-white/10! aria-pressed:hover:text-white aria-pressed:active:bg-white/10!',
          }"
          @update:model-value="setFilter"
        >
          <template #default="{ item, pressed }">
            <span
              v-if="item.value !== 'all'"
              class="mr-1.5 size-1.5 rounded-full"
              :class="pressed ? 'opacity-100' : 'opacity-70'"
              :style="{ backgroundColor: dotColor(item.value) }"
            />
            {{ item.label }}
            <span class="ml-1.5 font-mono text-[10px]" :class="pressed ? 'text-white/70' : 'text-mist/90'">{{ countFor(item.value) }}</span>
          </template>
        </UToggleGroup>
        <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-mist/90">
          {{ filtered.length }} items
        </p>
      </div>
    </RevealOnScroll>

    <div class="relative mt-8">
      <TransitionGroup
        tag="div"
        class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        move-class="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-2.5"
        leave-active-class="hidden"
      >
        <Motion v-for="(item, index) in filtered" :key="item.name" layout :initial="{ opacity: 0, y: 14 }"
          :animate="{ opacity: 1, y: 0 }" :transition="{ duration: 0.35, delay: Math.min(index * 0.02, 0.2) }"
          class="group relative h-full">
          <UCard
            class="flex h-full flex-col transition-all duration-300 ease-out hover:-translate-y-1 hover:border-ion/40"
            :ui="{ body: 'flex flex-1 flex-col p-5 sm:p-5' }">
            <div class="flex items-start justify-between gap-3">
              <div>
                <UBadge color="neutral" variant="soft" size="sm"
                  class="flex w-fit bg-transparent p-0 text-[9px] font-normal leading-normal tracking-[0.2em]"
                  :style="{ color: colorOf(item.category) }">
                  {{ categoryById[item.category]?.en }}
                </UBadge>
                <h3 class="mt-1.5 text-[15px] font-medium text-white">{{ item.name }}</h3>
              </div>
              <UBadge color="neutral" variant="soft" size="sm"
                class="shrink-0 rounded-full border bg-transparent px-2 py-0.5 text-[9px] font-normal leading-normal normal-case tracking-normal"
                :style="{
                  borderColor: withAlpha(colorOf(item.category), 27),
                  color: colorOf(item.category),
                }">
                {{ item.version }}
              </UBadge>
            </div>

            <p class="mt-3 text-[12.5px] leading-relaxed text-mist">{{ item.role }}</p>
            <p class="mt-3 border-t border-line/60 pt-3 text-[11.5px] leading-relaxed text-mist/90">{{ item.why }}</p>

            <div class="mt-auto flex items-center justify-between pt-4">
              <UBadge v-if="item.tag" color="neutral" variant="soft" size="sm"
                class="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] font-normal leading-normal tracking-wider text-mist">
                {{ item.tag }}
              </UBadge>
              <span v-else class="font-mono text-[9px] text-faint">—</span>
              <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-mist/90">
                {{ categoryById[item.category]?.label }}
              </span>
            </div>

            <span
              class="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity group-hover:opacity-100"
              :style="{ background: hoverGradient(item.category) }" />
          </UCard>
        </Motion>
      </TransitionGroup>
    </div>
  </section>
</template>
