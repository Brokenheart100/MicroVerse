<script setup lang="ts">
import { computed } from 'vue'
import {
  serviceEdges as rawServiceEdges,
  serviceNodes as rawServiceNodes,
  type ServiceNode,
} from '~/data/distributed'

const { tr, localize } = useContent()
const serviceNodes = localize(rawServiceNodes)
const serviceEdges = localize(rawServiceEdges)

const selected = defineModel<string>({ default: 'ordering' })

const nodeById = computed<Record<string, ServiceNode>>(() =>
  Object.fromEntries(serviceNodes.map((node) => [node.id, node])),
)

const active = computed(() => nodeById.value[selected.value] ?? serviceNodes[3]!)

const kindLabel: Record<string, string> = {
  gateway: 'EDGE',
  core: 'CORE',
  service: 'SERVICE',
  worker: 'WORKER',
}

function center(node: ServiceNode) {
  return { x: node.x + node.w / 2, y: node.y + node.h / 2 }
}

function borderPoint(node: ServiceNode, toward: { x: number; y: number }) {
  const { x: cx, y: cy } = center(node)
  const dx = toward.x - cx
  const dy = toward.y - cy
  const scaleX = dx === 0 ? Number.POSITIVE_INFINITY : node.w / 2 / Math.abs(dx)
  const scaleY = dy === 0 ? Number.POSITIVE_INFINITY : node.h / 2 / Math.abs(dy)
  const t = Math.min(scaleX, scaleY)
  return { x: cx + dx * t, y: cy + dy * t }
}

const edges = computed(() =>
  serviceEdges.map((edge, index) => {
    const from = nodeById.value[edge.from]!
    const to = nodeById.value[edge.to]!
    const start = borderPoint(from, center(to))
    const end = borderPoint(to, center(from))
    const midX = (start.x + end.x) / 2
    const midY = (start.y + end.y) / 2
    const dx = end.x - start.x
    const dy = end.y - start.y
    const length = Math.hypot(dx, dy) || 1
    const bend = (index % 2 === 0 ? 1 : -1) * 10
    const controlX = midX - (dy / length) * bend
    const controlY = midY + (dx / length) * bend
    const related = edge.from === selected.value || edge.to === selected.value
    return { ...edge, id: `${edge.from}-${edge.to}`, start, end, controlX, controlY, midX, midY, related }
  }),
)

const visibleEdges = computed(() => edges.value.filter((edge) => edge.related))

const legend = [
  { label: tr('同步调用'), kind: 'sync' as const },
  { label: tr('异步事件 / 命令'), kind: 'async' as const },
]
</script>

<template>
  <div class="grid gap-5 lg:grid-cols-[1.55fr,1fr]">
    <UCard class="relative" :ui="{ body: 'p-4 sm:p-6' }">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            v-for="item in legend"
            :key="item.kind"
            color="neutral"
            variant="subtle"
            class="gap-2 px-2.5 py-1 font-sans text-[11px] font-normal leading-[16.5px] normal-case tracking-normal text-faint"
          >
            <svg width="26" height="6" viewBox="0 0 26 6" aria-hidden="true">
              <line
                x1="1"
                y1="3"
                x2="25"
                y2="3"
                :stroke="item.kind === 'sync' ? 'var(--color-faint)' : 'var(--nx-violet)'"
                stroke-width="1.5"
                :stroke-dasharray="item.kind === 'async' ? '4 4' : undefined"
              />
            </svg>
            {{ item.label }}
          </UBadge>
        </div>
        <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">click a node</p>
      </div>

      <svg
        viewBox="0 0 960 520"
        class="w-full"
        role="group"
        :aria-label="tr('Aurora Commerce 服务拓扑图')"
      >
        <defs>
          <marker id="arrow-sync" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-faint)" />
          </marker>
          <marker id="arrow-async" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--nx-violet)" />
          </marker>
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g aria-hidden="true">
          <path
            v-for="edge in edges"
            :key="edge.id"
            :d="`M ${edge.start.x} ${edge.start.y} Q ${edge.controlX} ${edge.controlY} ${edge.end.x} ${edge.end.y}`"
            fill="none"
            :stroke="edge.kind === 'sync' ? 'var(--color-faint)' : 'var(--nx-violet)'"
            :stroke-width="edge.related ? 1.6 : 1"
            :stroke-dasharray="edge.kind === 'async' ? '4 5' : undefined"
            :opacity="edge.related ? 0.9 : 0.16"
            :marker-end="`url(#arrow-${edge.kind})`"
            class="transition-opacity duration-300"
          />
        </g>

        <g aria-hidden="true">
          <text
            v-for="edge in visibleEdges"
            :key="`label-${edge.id}`"
            :x="edge.midX"
            :y="edge.midY - 6"
            text-anchor="middle"
            fill="var(--color-mist)"
            stroke="var(--color-void)"
            stroke-width="5"
            paint-order="stroke"
            class="font-mono text-[9.5px]"
          >
            {{ edge.label }}
          </text>
        </g>

        <g
          v-for="node in serviceNodes"
          :key="node.id"
          role="button"
          tabindex="0"
          :aria-label="`${node.name} — ${node.cn}`"
          :aria-pressed="selected === node.id"
          class="cursor-pointer outline-none"
          @click="selected = node.id"
          @keydown.enter.prevent="selected = node.id"
          @keydown.space.prevent="selected = node.id"
        >
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.w"
            :height="node.h"
            rx="14"
            :fill="node.kind === 'core' ? withAlpha(node.color, 9) : 'var(--color-panel)'"
            :stroke="selected === node.id ? node.color : withAlpha(node.color, 33)"
            :stroke-width="selected === node.id ? 1.8 : 1"
            :style="selected === node.id ? `filter: drop-shadow(0 0 14px ${withAlpha(node.color, 33)})` : ''"
            class="transition-all duration-300"
          />
          <text
            :x="node.x + 14"
            :y="node.y + 24"
            :fill="node.color"
            class="font-mono text-[9px] tracking-[0.18em]"
          >
            {{ kindLabel[node.kind] }}
          </text>
          <text
            :x="node.x + 14"
            :y="node.y + (node.kind === 'core' ? 46 : 42)"
            fill="var(--color-white)"
            class="text-[13px] font-semibold"
          >
            {{ node.name }}
          </text>
          <text
            :x="node.x + 14"
            :y="node.y + (node.kind === 'core' ? 66 : 57)"
            fill="var(--color-mist)"
            class="text-[10.5px]"
          >
            {{ node.cn }}
          </text>
          <text
            v-if="node.kind === 'core'"
            :x="node.x + 14"
            :y="node.y + 84"
            fill="var(--color-faint)"
            class="font-mono text-[9px]"
          >
            :{{ node.port }} · orders aggregate
          </text>
        </g>
      </svg>

      <p class="mt-2 text-[11px] leading-relaxed text-faint">
        {{ tr('异步链路经 RabbitMQ 投递，图中的虚线不代表点对点长连接。同步链路一律带超时与熔断。') }}
      </p>
    </UCard>

    <UCard :ui="{ body: 'p-6 sm:p-6' }">
      <div
        class="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full blur-3xl"
        :style="{ backgroundColor: withAlpha(active.color, 13) }"
      />
      <Transition
        mode="out-in"
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0"
      >
        <div :key="active.id" class="relative">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-mono text-[10px] uppercase tracking-[0.24em]" :style="{ color: active.color }">
                {{ kindLabel[active.kind] }} · :{{ active.port }}
              </p>
              <h3 class="mt-2 font-display text-xl text-white">{{ active.name }}</h3>
              <p class="mt-0.5 text-sm text-mist">{{ active.cn }}</p>
            </div>
            <span class="mt-1 size-2.5 rounded-full" :style="{ backgroundColor: active.color, boxShadow: `0 0 14px ${withAlpha(active.color, 55)}` }" />
          </div>

          <p class="mt-5 text-[13px] leading-relaxed text-mist">{{ active.role }}</p>

          <dl class="mt-6 space-y-4">
            <div class="border-t border-line/70 pt-3">
              <dt class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">owns</dt>
              <dd class="mt-1 font-mono text-[11px] leading-relaxed text-mist">{{ active.owns }}</dd>
            </div>
            <div class="border-t border-line/70 pt-3">
              <dt class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">listens</dt>
              <dd class="mt-1 font-mono text-[11px] leading-relaxed text-mist">{{ active.listens }}</dd>
            </div>
            <div class="border-t border-line/70 pt-3">
              <dt class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">publishes</dt>
              <dd class="mt-1 font-mono text-[11px] leading-relaxed text-mist">{{ active.publishes }}</dd>
            </div>
            <div class="border-t border-line/70 pt-3">
              <dt class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">failure mode</dt>
              <dd class="mt-1 text-[12px] leading-relaxed text-faint">{{ active.failure }}</dd>
            </div>
          </dl>
        </div>
      </Transition>
    </UCard>
  </div>
</template>
