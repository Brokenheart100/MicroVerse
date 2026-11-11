<script setup lang="ts">
import { Motion, useMotionTemplate, useMotionValue, useSpring } from 'motion-v'

const x = useMotionValue(-800)
const y = useMotionValue(-800)
const sx = useSpring(x, { stiffness: 90, damping: 22, mass: 0.6 })
const sy = useSpring(y, { stiffness: 90, damping: 22, mass: 0.6 })
const glow = useMotionTemplate`radial-gradient(620px circle at ${sx}px ${sy}px, rgba(124,92,255,0.13), rgba(34,211,238,0.05) 38%, transparent 68%)`
const visible = ref(false)

function move(event: PointerEvent) {
  x.set(event.clientX)
  y.set(event.clientY)
  if (!visible.value) visible.value = true
}

onMounted(() => {
  if (!window.matchMedia('(pointer: fine)').matches) return
  window.addEventListener('pointermove', move, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', move)
})
</script>

<template>
  <Motion
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-30 hidden mix-blend-screen transition-opacity duration-700 lg:block"
    :style="{ background: glow, opacity: visible ? 1 : 0 }"
  />
</template>
