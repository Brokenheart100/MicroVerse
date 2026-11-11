<script setup lang="ts">
import { Motion, useReducedMotion } from 'motion-v'

const props = withDefaults(
  defineProps<{
    delay?: number
    y?: number
    duration?: number
    once?: boolean
    amount?: number
  }>(),
  { delay: 0, y: 26, duration: 0.75, once: true, amount: 0.2 },
)

const reduce = useReducedMotion()
const initial = computed(() => (reduce.value ? false : { opacity: 0, y: props.y }))
</script>

<template>
  <Motion
    :initial="initial"
    :while-in-view="reduce ? undefined : { opacity: 1, y: 0 }"
    :in-view-options="{ once, margin: '-60px', amount }"
    :transition="{ duration, delay, ease: [0.22, 1, 0.36, 1] }"
  >
    <slot />
  </Motion>
</template>
