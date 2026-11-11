<script setup lang="ts">
import { computed, ref } from 'vue'
import { contextEdges, contexts } from '~/data/ddd'

const selected = defineModel<string>({ default: 'ordering' })
const hovered = ref<string | null>(null)

const nodeById = Object.fromEntries(contexts.map((c) => [c.id, c]))

function anchor(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const sx = dx === 0 ? Infinity : 84 / Math.abs(dx)
  const sy = dy === 0 ? Infinity : 36 / Math.abs(dy)
  const s = Math.min(sx, sy)
  return { x: from.x + dx * s, y: from.y + dy * s }
}

const edges = computed(() =>
  contextEdges.map((edge) => {
    const from = nodeById[edge.from]!
    const to = nodeById[edge.to]!
    const a = anchor(from, to)
    const b = anchor(to, from)
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = (-(b.y - a.y) / len) * 13
    const ny = ((b.x - a.x) / len) * 13
    const active = hovered.value === edge.from || hovered.value === edge.to || selected.value === edge.from || selected.value === edge.to
    return { ...edge, a, b, labelX: mx + nx, labelY: my + ny, active }
  }),
)

const typeLabel = { core: 'CORE', supporting: 'SUPPORTING', generic: 'GENERIC' } as const
</script>

<template>
  <div class="relative">
    <div class="overflow-x-auto">
      <svg viewBox="0 0 960 540" class="h-auto w-full min-w-[720px] select-none" role="img" aria-label="限界上下文地图">
        <defs>
          <marker id="ctx-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L7,4 L0,8 Z" fill="rgba(255,255,255,0.4)" />
          </marker>
          <radialGradient id="ctx-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#d4ff6b" stop-opacity="0.13" />
            <stop offset="100%" stop-color="#d4ff6b" stop-opacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="960" height="540" fill="transparent" />
        <circle cx="480" cy="276" r="210" fill="url(#ctx-core)" />
        <circle cx="480" cy="276" r="236" fill="none" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 9" />

        <!-- edges -->
        <g v-for="edge in edges" :key="`${edge.from}-${edge.to}`" :opacity="edge.active ? 0.95 : 0.35" class="transition-opacity duration-300">
          <line
            :x1="edge.a.x"
            :y1="edge.a.y"
            :x2="edge.b.x"
            :y2="edge.b.y"
            stroke="rgba(255,255,255,0.4)"
            stroke-width="1"
            :stroke-dasharray="edge.dashed ? '4 7' : undefined"
            marker-end="url(#ctx-arrow)"
            :class="edge.dashed ? 'edge-dash' : undefined"
          />
          <text
            :x="edge.labelX"
            :y="edge.labelY"
            text-anchor="middle"
            class="fill-white/45 font-mono text-[8px]"
            stroke="#05060b"
            stroke-width="5"
            paint-order="stroke"
            letter-spacing="0.6"
          >{{ edge.label }}</text>
        </g>

        <!-- nodes -->
        <g
          v-for="ctx in contexts"
          :key="ctx.id"
          class="cursor-pointer"
          tabindex="0"
          role="button"
          :aria-label="`${ctx.cn} ${ctx.name}`"
          @click="selected = ctx.id"
          @keydown.enter="selected = ctx.id"
          @pointerenter="hovered = ctx.id"
          @pointerleave="hovered = null"
        >
          <rect
            :x="ctx.x - 84"
            :y="ctx.y - 36"
            width="168"
            height="72"
            rx="13"
            :fill="selected === ctx.id ? 'rgba(255,255,255,0.055)' : 'rgba(8,10,17,0.9)'"
            :stroke="selected === ctx.id ? ctx.color : 'rgba(255,255,255,0.13)'"
            :stroke-width="selected === ctx.id ? 1.5 : 1"
            class="transition-all duration-300"
            :style="selected === ctx.id ? { filter: `drop-shadow(0 0 18px ${ctx.color}55)` } : undefined"
          />
          <rect :x="ctx.x - 84" :y="ctx.y - 36" width="168" height="72" rx="13" fill="transparent" />
          <circle :cx="ctx.x - 62" :cy="ctx.y - 12" r="3.5" :fill="ctx.color" />
          <text :x="ctx.x - 50" :y="ctx.y - 8" class="fill-white/90 font-display text-[14px]" font-weight="500">{{ ctx.name }}</text>
          <text :x="ctx.x - 50" :y="ctx.y + 10" class="fill-white/35 text-[10px]">{{ ctx.cn }}</text>
          <text
            :x="ctx.x + 65"
            :y="ctx.y + 25"
            text-anchor="end"
            class="font-mono text-[7.5px]"
            :fill="ctx.type === 'core' ? ctx.color : 'rgba(255,255,255,0.28)'"
            letter-spacing="1.2"
          >{{ typeLabel[ctx.type] }}</text>
        </g>

        <text x="20" y="524" class="fill-white/25 font-mono text-[8px]" letter-spacing="1.4">
          SOLID = COMMAND · DASHED = EVENT · CLICK A CONTEXT
        </text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.edge-dash {
  animation: edge-dash 2.4s linear infinite;
}

@keyframes edge-dash {
  to {
    stroke-dashoffset: -22;
  }
}

@media (prefers-reduced-motion: reduce) {
  .edge-dash {
    animation: none;
  }
}
</style>
