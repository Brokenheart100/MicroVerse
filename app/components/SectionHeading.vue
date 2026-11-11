<script setup lang="ts">
withDefaults(
  defineProps<{
    kicker?: string
    title?: string
    lead?: string
    align?: 'left' | 'center'
    index?: string
  }>(),
  { align: 'left' },
)
</script>

<template>
  <div :class="align === 'center' ? 'mx-auto max-w-3xl text-center' : ''">
    <div v-if="kicker" class="flex items-center gap-3" :class="align === 'center' ? 'justify-center' : ''">
      <span class="h-px w-7 bg-gradient-to-r from-transparent to-ion/70" />
      <span class="kicker">{{ kicker }}</span>
      <span v-if="index" class="font-mono text-[10px] tracking-[0.2em] text-faint/60">{{ index }}</span>
    </div>

    <h2 class="mt-5 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.9rem]">
      <slot name="title">{{ title }}</slot>
    </h2>

    <p
      v-if="lead"
      class="mt-5 text-[15.5px] leading-relaxed text-mist sm:text-base"
      :class="align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl'"
    >
      {{ lead }}
    </p>
    <slot />
  </div>
</template>
