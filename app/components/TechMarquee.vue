<script setup lang="ts">
defineProps<{
  items: string[]
}>()
</script>

<template>
  <div class="relative overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-5">
    <!-- The gradient mask uses #000 only as an alpha ramp; mask luminance/color is irrelevant, so it works on both palettes. -->
    <UMarquee
      :repeat="2"
      pause-on-hover
      :overlay="false"
      aria-hidden="true"
      class="[--gap:2.5rem] [--duration:46s] [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]"
    >
      <span
        v-for="item in items"
        :key="item"
        class="flex items-center gap-3 whitespace-nowrap font-mono text-[11.5px] uppercase tracking-[0.16em] text-faint"
      >
        <span class="h-1 w-1 rotate-45 bg-ion/60" />
        {{ item }}
      </span>
    </UMarquee>
  </div>
</template>
