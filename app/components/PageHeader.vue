<script setup lang="ts">
withDefaults(
  defineProps<{
    index: string
    kicker: string
    title: string
    lead: string
    meta?: string[]
  }>(),
  { meta: () => [] },
)
</script>

<template>
  <section class="relative overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40">
    <div class="pointer-events-none absolute -top-24 right-0 hidden h-[420px] w-[420px] rounded-full bg-ion/10 blur-[110px] lg:block" />
    <div class="shell relative">
      <div class="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <div class="flex items-center gap-3">
            <span class="relative flex h-1.5 w-1.5">
              <span class="absolute inline-flex h-full w-full rounded-full bg-aqua opacity-75" style="animation: ping-ring 2.4s ease-out infinite" />
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-aqua" />
            </span>
            <span class="kicker">{{ kicker }}</span>
            <span class="font-mono text-[10px] tracking-[0.2em] text-faint/60">/ {{ index }}</span>
          </div>

          <h1 class="mt-6 max-w-4xl font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.4rem]">
            {{ title }}
          </h1>

          <p class="mt-6 max-w-2xl text-[15.5px] leading-relaxed text-mist sm:text-[17px]">
            {{ lead }}
          </p>

          <div v-if="meta.length" class="mt-7 flex flex-wrap gap-2">
            <span v-for="m in meta" :key="m" class="chip">{{ m }}</span>
          </div>
        </div>

        <div class="hidden select-none font-display text-[9rem] font-semibold leading-none tracking-tighter text-white/[0.045] lg:block">
          {{ index }}
        </div>
      </div>
    </div>
  </section>
</template>
