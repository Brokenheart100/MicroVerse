<script setup lang="ts">
const props = defineProps<{
  current: string
}>()

const { t } = useI18n()
const nav = useSiteNav()
const localePath = useLocalePath()
const index = computed(() => nav.value.findIndex((item) => item.to === localePath(props.current)))
const prev = computed(() => (index.value > 0 ? nav.value[index.value - 1] : null))
const next = computed(() => (index.value >= 0 && index.value < nav.value.length - 1 ? nav.value[index.value + 1] : null))
</script>

<template>
  <section class="border-t border-white/[0.06] py-12">
    <div class="shell grid gap-3 sm:grid-cols-2">
      <UButton
        v-if="prev"
        :to="prev.to"
        color="neutral"
        variant="ghost"
        size="lg"
        block
        class="group justify-start gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-5 text-left transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.04]"
        :ui="{ label: 'min-w-0 flex-1 whitespace-normal' }"
      >
        <UIcon
          name="i-lucide-arrow-left"
          class="size-4 shrink-0 text-white/30 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:text-white"
        />
        <span class="min-w-0">
          <span class="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">{{ t('chrome.prevChapter') }} · {{ prev.index }}</span>
          <span class="mt-1 block truncate font-display text-[15px] text-white/75 group-hover:text-white">{{ prev.label }}</span>
        </span>
      </UButton>
      <span v-else />

      <UButton
        v-if="next"
        :to="next.to"
        color="neutral"
        variant="ghost"
        size="lg"
        block
        class="group justify-end gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-5 text-right transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.04]"
        :ui="{ label: 'min-w-0 flex-1 whitespace-normal' }"
      >
        <span class="min-w-0">
          <span class="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">{{ t('chrome.nextChapter') }} · {{ next.index }}</span>
          <span class="mt-1 block truncate font-display text-[15px] text-white/75 group-hover:text-white">{{ next.label }}</span>
        </span>
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 shrink-0 text-white/30 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white"
        />
      </UButton>
    </div>
  </section>
</template>
