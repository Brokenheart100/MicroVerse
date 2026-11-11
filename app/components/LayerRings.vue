<script setup lang="ts">
import { layers } from '~/data/architecture'

const activeId = defineModel<string>({ default: 'domain' })

const C = 260
const arcTop = arcPath(205, 270, 450)
const arcBottom = arcPath(205, 90, 270)
const ringApp = 140
const ringDomain = 72

function pt(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)] as const
}

function arcPath(r: number, start: number, end: number) {
  const [x1, y1] = pt(r, start)
  const [x2, y2] = pt(r, end)
  const large = end - start > 180 ? 1 : 0
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

const layerById = {
  domain: layers.find((layer) => layer.id === 'domain')!,
  application: layers.find((layer) => layer.id === 'application')!,
  infrastructure: layers.find((layer) => layer.id === 'infrastructure')!,
  presentation: layers.find((layer) => layer.id === 'presentation')!,
}

function isActive(id: string) {
  return activeId.value === id
}

function select(id: string) {
  activeId.value = id
}

const arrows = [45, 135, 225, 315].map((deg) => {
  const [x1, y1] = pt(196, deg)
  const [x2, y2] = pt(163, deg)
  return { x1, y1, x2, y2 }
})
</script>

<template>
  <div class="relative mx-auto w-full max-w-[520px] select-none">
    <svg viewBox="0 0 520 520" class="h-auto w-full overflow-visible" role="img" aria-label="整洁架构同心圆：表现层与基础设施在外，应用层居中，领域层在核心">
      <defs>
        <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#d4ff6b" stop-opacity="0.28" />
          <stop offset="70%" stop-color="#d4ff6b" stop-opacity="0.04" />
          <stop offset="100%" stop-color="#d4ff6b" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="app-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#7c5cff" stop-opacity="0.15" />
        </linearGradient>
        <marker id="arrow-head" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M0,0 L6,3.5 L0,7 Z" fill="rgba(255,255,255,0.28)" />
        </marker>
      </defs>

      <!-- ambient orbit -->
      <circle
        cx="260"
        cy="260"
        r="232"
        fill="none"
        stroke="rgba(255,255,255,0.13)"
        stroke-width="1"
        stroke-dasharray="2 12"
        class="orbit"
      />
      <circle cx="260" cy="260" r="250" fill="url(#core-glow)" opacity="0.5" />

      <!-- presentation -->
      <g class="cursor-pointer" tabindex="0" role="button" aria-label="表现层" @click="select('presentation')" @keydown.enter="select('presentation')">
        <path :d="arcTop" fill="none" stroke="transparent" stroke-width="46" />
        <path
          :d="arcTop"
          fill="none"
          :stroke="layerById.presentation.color"
          :stroke-width="isActive('presentation') ? 10 : 5"
          :opacity="isActive('presentation') ? 1 : 0.38"
          stroke-linecap="round"
          class="transition-all duration-500"
          :style="isActive('presentation') ? { filter: 'drop-shadow(0 0 10px rgba(255,184,107,0.45))' } : undefined"
        />
        <text x="260" y="30" text-anchor="middle" class="fill-white/35 font-mono text-[9px] uppercase" letter-spacing="3">Presentation · 协议</text>
      </g>

      <!-- infrastructure -->
      <g class="cursor-pointer" tabindex="0" role="button" aria-label="基础设施层" @click="select('infrastructure')" @keydown.enter="select('infrastructure')">
        <path :d="arcBottom" fill="none" stroke="transparent" stroke-width="46" />
        <path
          :d="arcBottom"
          fill="none"
          :stroke="layerById.infrastructure.color"
          :stroke-width="isActive('infrastructure') ? 10 : 5"
          :opacity="isActive('infrastructure') ? 1 : 0.38"
          stroke-linecap="round"
          class="transition-all duration-500"
          :style="isActive('infrastructure') ? { filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.45))' } : undefined"
        />
        <text x="260" y="500" text-anchor="middle" class="fill-white/35 font-mono text-[9px] uppercase" letter-spacing="3">Infrastructure · 适配器</text>
      </g>

      <!-- application ring -->
      <g class="cursor-pointer" tabindex="0" role="button" aria-label="应用层" @click="select('application')" @keydown.enter="select('application')">
        <circle cx="260" cy="260" :r="ringApp" fill="none" stroke="transparent" stroke-width="42" />
        <circle
          cx="260"
          cy="260"
          :r="ringApp"
          fill="none"
          :stroke="layerById.application.color"
          :stroke-width="isActive('application') ? 8 : 4"
          :opacity="isActive('application') ? 1 : 0.34"
          class="transition-all duration-500"
          :style="isActive('application') ? { filter: 'drop-shadow(0 0 12px rgba(167,139,250,0.5))' } : undefined"
        />
        <text x="260" y="152" text-anchor="middle" class="fill-white/30 font-mono text-[9px] uppercase" letter-spacing="3">Application</text>
      </g>

      <!-- domain core -->
      <g class="cursor-pointer" tabindex="0" role="button" aria-label="领域层" @click="select('domain')" @keydown.enter="select('domain')">
        <circle cx="260" cy="260" :r="ringDomain + 18" fill="transparent" />
        <circle cx="260" cy="260" :r="ringDomain" fill="rgba(212,255,107,0.05)" />
        <circle
          cx="260"
          cy="260"
          :r="ringDomain"
          fill="url(#app-grad)"
          fill-opacity="0.08"
          :stroke="layerById.domain.color"
          :stroke-width="isActive('domain') ? 4 : 2"
          :opacity="isActive('domain') ? 1 : 0.5"
          class="transition-all duration-500"
          :style="isActive('domain') ? { filter: 'drop-shadow(0 0 22px rgba(212,255,107,0.35))' } : undefined"
        />
        <text x="260" y="252" text-anchor="middle" class="fill-white font-display text-[15px]" font-weight="600">Domain</text>
        <text x="260" y="272" text-anchor="middle" class="fill-lime/70 font-mono text-[8px] uppercase" letter-spacing="2">0 dependencies</text>
      </g>

      <!-- inward dependency arrows -->
      <g opacity="0.6">
        <line
          v-for="(a, i) in arrows"
          :key="i"
          :x1="a.x1"
          :y1="a.y1"
          :x2="a.x2"
          :y2="a.y2"
          stroke="rgba(255,255,255,0.28)"
          stroke-width="1"
          stroke-dasharray="3 5"
          marker-end="url(#arrow-head)"
          class="dash-flow"
        />
      </g>

      <!-- corner ticks -->
      <g class="fill-white/20 font-mono text-[8px]">
        <text x="12" y="20">DEPENDENCY → INWARD</text>
        <text x="508" y="508" text-anchor="end">NEXUS / CLEAN ARCH</text>
      </g>
    </svg>

    <!-- click affordance labels -->
    <div class="mt-1 flex flex-wrap items-center justify-center gap-2">
      <button
        v-for="layer in layers"
        :key="layer.id"
        type="button"
        class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] transition-all duration-300"
        :class="isActive(layer.id) ? 'border-white/25 bg-white/[0.06] text-white' : 'border-white/[0.07] text-white/35 hover:border-white/20 hover:text-white/70'"
        @click="select(layer.id)"
      >
        <span class="h-1 w-1 rounded-full" :style="{ background: layer.color, opacity: isActive(layer.id) ? 1 : 0.4 }" />
        {{ layer.en }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.orbit {
  transform-origin: 260px 260px;
  animation: spin 90s linear infinite;
}

.dash-flow {
  animation: dash 3.2s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  to {
    stroke-dashoffset: -32;
  }
}

@media (prefers-reduced-motion: reduce) {
  .orbit,
  .dash-flow {
    animation: none;
  }
}
</style>
