<script setup lang="ts">
import { Motion, useScroll, useSpring } from 'motion-v'

const { scrollYProgress } = useScroll()
const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 })
</script>

<template>
  <Motion
    aria-hidden="true"
    class="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-ion via-aqua to-lime"
    :style="{ scaleX: progress }"
  />
</template>
