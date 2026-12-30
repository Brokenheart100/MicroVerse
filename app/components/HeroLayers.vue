<script setup lang="ts">
import { Motion, useMotionValue, useReducedMotion, useSpring } from 'motion-v'
import { layerStack as rawLayerStack } from '~/data/home'

const { localize } = useContent()
const layerStack = localize(rawLayerStack)

const reduce = useReducedMotion()
const active = ref(2)
const hovered = ref(false)

const rotateX = useMotionValue(0)
const rotateY = useMotionValue(0)
const sx = useSpring(rotateX, { stiffness: 80, damping: 20 })
const sy = useSpring(rotateY, { stiffness: 80, damping: 20 })

let timer: ReturnType<typeof setInterval> | undefined

function startCycle() {
  if (reduce.value) return
  stopCycle()
  timer = setInterval(() => {
    if (hovered.value) return
    active.value = (active.value + 1) % layerStack.length
  }, 3200)
}

function stopCycle() {
  if (timer) clearInterval(timer)
  timer = undefined
}

function onMove(event: PointerEvent) {
  if (reduce.value || !window.matchMedia('(pointer: fine)').matches) return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const px = (event.clientX - rect.left) / rect.width - 0.5
  const py = (event.clientY - rect.top) / rect.height - 0.5
  rotateY.set(px * 10)
  rotateX.set(py * -8)
}

function reset() {
  hovered.value = false
  rotateX.set(0)
  rotateY.set(0)
}

// Active card: a theme-aware ring + glow derived from the layer color token.
function activeGlow(color: string) {
  return { boxShadow: `0 0 0 1px ${withAlpha(color, 20)}, 0 30px 70px -40px ${withAlpha(color, 60)}` }
}

onMounted(startCycle)
onBeforeUnmount(stopCycle)
</script>

<template>
  <div class="relative mx-auto w-full max-w-[560px]">
    <!-- orbiting backdrop -->
    <div class="pointer-events-none absolute inset-0 -z-10">
      <div class="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
      <div class="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-ion/20 animate-spin [animation-duration:26s] motion-reduce:animate-none" />
      <div class="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(124,92,255,0.16)_60deg,transparent_120deg,rgba(34,211,238,0.10)_220deg,transparent_300deg)] blur-2xl animate-spin [animation-duration:40s] motion-reduce:animate-none" />
      <div class="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ion/10 blur-[80px]" />
    </div>

    <div
      class="relative [perspective:1200px] px-1 py-6 sm:px-4"
      @pointermove="onMove"
      @pointerenter="hovered = true"
      @pointerleave="reset"
    >
      <Motion class="relative [transform-style:preserve-3d]" :style="{ rotateX: sx, rotateY: sy }">
        <div class="space-y-2.5">
          <Motion
            v-for="(layer, i) in layerStack"
            :key="layer.en"
            :animate="{ x: active === i ? 14 : 0 }"
            :transition="{ type: 'spring', stiffness: 260, damping: 26 }"
            class="group relative cursor-pointer overflow-hidden rounded-2xl border p-4 backdrop-blur-xl transition-colors duration-300 sm:p-5"
            :class="
              active === i
                ? 'border-white/20 bg-ink shadow-[0_25px_60px_-30px_var(--nx-card-shadow)]'
                : 'border-white/[0.08] bg-ink/80 hover:border-white/15'
            "
            :style="active === i ? activeGlow(layer.color) : undefined"
            role="button"
            tabindex="0"
            :aria-pressed="active === i"
            @click="active = i"
            @keydown.enter.prevent="active = i"
            @keydown.space.prevent="active = i"
          >
            <span
              class="absolute inset-y-0 left-0 w-[2px] transition-opacity duration-300"
              :style="{ background: layer.color, opacity: active === i ? 1 : 0.25 }"
            />
            <div class="flex items-center justify-between gap-4">
              <div class="min-w-0">
                <div class="flex items-center gap-2.5">
                  <span class="font-mono text-[10px] tracking-[0.18em]" :style="{ color: layer.color }">{{ layer.index }}</span>
                  <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{{ layer.en }}</span>
                </div>
                <p class="mt-1 font-display text-[17px] font-medium text-white sm:text-lg">{{ layer.name }}</p>
              </div>
              <span class="hidden shrink-0 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-mist sm:block">
                {{ layer.metric }}
              </span>
            </div>

            <Motion
              :initial="false"
              :animate="{ height: active === i ? 'auto' : 0, opacity: active === i ? 1 : 0 }"
              :transition="{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }"
              class="overflow-hidden"
            >
              <p class="mt-3 max-w-md text-[12.5px] leading-relaxed text-mist">{{ layer.role }}</p>
            </Motion>

            <div class="absolute inset-y-0 right-0 w-24 bg-[radial-gradient(circle_at_right,color-mix(in_srgb,var(--color-white)_6%,transparent),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </Motion>
        </div>

        <!-- dependency arrow rail -->
        <div class="pointer-events-none absolute -left-3 top-8 bottom-8 hidden w-px bg-gradient-to-b from-white/0 via-white/15 to-lime/40 sm:block">
          <span
            class="absolute -left-[3px] top-1/2 h-[7px] w-[7px] animate-rail-run rounded-full bg-aqua shadow-[0_0_12px_2px_color-mix(in_srgb,var(--color-aqua)_70%,transparent)] motion-reduce:animate-none motion-reduce:top-1/2"
          />
        </div>
      </Motion>

      <!-- floating annotations -->
      <Motion
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 0.9, duration: 0.7 }"
        class="pointer-events-none absolute -right-2 top-2 hidden rounded-full border border-white/10 bg-ink/90 px-3 py-1.5 font-mono text-[10px] text-aqua shadow-[0_12px_30px_-14px_var(--nx-card-shadow)] backdrop-blur sm:flex"
      >
        compile-time inward ↓
      </Motion>
      <Motion
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 1.1, duration: 0.7 }"
        class="pointer-events-none absolute -left-4 bottom-4 hidden rounded-full border border-lime/25 bg-ink/90 px-3 py-1.5 font-mono text-[10px] text-lime shadow-[0_12px_30px_-14px_var(--nx-card-shadow)] backdrop-blur sm:flex"
      >
        domain · zero dependencies
      </Motion>
    </div>

    <p class="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
      {{ layerStack[active]?.en }} → {{ layerStack[active]?.role }}
    </p>
  </div>
</template>
