<script setup lang="ts">
defineProps<{
  items: string[]
}>()
</script>

<template>
  <div class="relative overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-5">
    <div class="mask-fade-x flex">
      <div class="marquee flex w-max shrink-0 items-center gap-10 pr-10">
        <span
          v-for="item in items"
          :key="`a-${item}`"
          class="flex items-center gap-3 whitespace-nowrap font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/35"
        >
          <span class="h-1 w-1 rotate-45 bg-ion/60" />
          {{ item }}
        </span>
      </div>
      <div aria-hidden="true" class="marquee flex w-max shrink-0 items-center gap-10 pr-10">
        <span
          v-for="item in items"
          :key="`b-${item}`"
          class="flex items-center gap-3 whitespace-nowrap font-mono text-[11.5px] uppercase tracking-[0.16em] text-white/35"
        >
          <span class="h-1 w-1 rotate-45 bg-ion/60" />
          {{ item }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  animation: marquee 46s linear infinite;
}

.marquee:hover {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .marquee {
    animation: none;
  }
}
</style>
