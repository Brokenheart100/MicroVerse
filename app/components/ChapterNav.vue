<script setup lang="ts">
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { siteNav } from '~/data/nav'

const props = defineProps<{
  current: string
}>()

const index = computed(() => siteNav.findIndex((item) => item.to === props.current))
const prev = computed(() => (index.value > 0 ? siteNav[index.value - 1] : null))
const next = computed(() => (index.value >= 0 && index.value < siteNav.length - 1 ? siteNav[index.value + 1] : null))
</script>

<template>
  <section class="border-t border-white/[0.06] py-12">
    <div class="shell grid gap-3 sm:grid-cols-2">
      <NuxtLink
        v-if="prev"
        :to="prev.to"
        class="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-5 transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.04]"
      >
        <ArrowLeft class="h-4 w-4 shrink-0 text-white/30 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:text-white" />
        <span class="min-w-0">
          <span class="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">上一章 · {{ prev.index }}</span>
          <span class="mt-1 block truncate font-display text-[15px] text-white/75 group-hover:text-white">{{ prev.label }}</span>
        </span>
      </NuxtLink>
      <span v-else />

      <NuxtLink
        v-if="next"
        :to="next.to"
        class="group flex items-center justify-end gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-5 text-right transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.04]"
      >
        <span class="min-w-0">
          <span class="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">下一章 · {{ next.index }}</span>
          <span class="mt-1 block truncate font-display text-[15px] text-white/75 group-hover:text-white">{{ next.label }}</span>
        </span>
        <ArrowRight class="h-4 w-4 shrink-0 text-white/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
      </NuxtLink>
    </div>
  </section>
</template>
