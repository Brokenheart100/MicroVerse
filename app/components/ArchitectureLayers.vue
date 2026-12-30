<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { layers as rawLayers } from '~/data/architecture'

const { localize } = useContent()
const layers = localize(rawLayers)

const activeLayerId = ref('domain')
const activeLayer = computed(() => layers.find((layer) => layer.id === activeLayerId.value) ?? layers[0]!)
</script>

<template>
  <section class="pb-20 sm:pb-24">
    <div class="shell">
      <div class="grid items-start gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        <RevealOnScroll>
          <LayerRings v-model="activeLayerId" />
        </RevealOnScroll>

        <RevealOnScroll :delay="0.1">
          <UCard :ui="{ body: 'p-6 sm:p-8' }">
            <div
              class="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-30 blur-[80px]"
              :style="{ background: activeLayer.color }"
            />
            <AnimatePresence mode="wait">
              <Motion
                :key="activeLayer.id"
                :initial="{ opacity: 0, y: 14 }"
                :animate="{ opacity: 1, y: 0 }"
                :exit="{ opacity: 0, y: -10 }"
                :transition="{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }"
                class="relative"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="font-mono text-[11px] tracking-[0.2em]" :style="{ color: activeLayer.color }">{{ activeLayer.index }}</span>
                    <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{{ activeLayer.en }}</span>
                  </div>
                  <UBadge
                    color="neutral"
                    variant="subtle"
                    class="rounded-full border border-white/10 bg-transparent px-2.5 py-1 font-mono text-[9.5px] font-normal normal-case tracking-normal text-mist ring-0"
                  >{{ activeLayer.metric }}</UBadge>
                </div>

                <h2 class="mt-4 font-display text-3xl font-medium tracking-tight text-white">{{ activeLayer.name }}</h2>
                <p class="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em]" :style="{ color: activeLayer.color }">
                  {{ activeLayer.role }}
                </p>
                <p class="mt-4 text-[13px] leading-relaxed text-mist">{{ activeLayer.summary }}</p>

                <div class="mt-6 space-y-2.5">
                  <p class="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">Responsibilities</p>
                  <div v-for="item in activeLayer.responsibilities" :key="item" class="flex items-start gap-2.5">
                    <UIcon name="i-lucide-check" class="mt-0.5 size-3.5 shrink-0" :style="{ color: activeLayer.color }" />
                    <span class="text-[12.5px] leading-relaxed text-mist">{{ item }}</span>
                  </div>
                </div>

                <div class="mt-6 grid gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
                  <div>
                    <p class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-lime">Allowed</p>
                    <ul class="mt-2 space-y-1.5">
                      <li v-for="item in activeLayer.allows" :key="item" class="flex items-start gap-1.5 text-[11.5px] text-mist">
                        <UIcon name="i-lucide-check" class="mt-0.5 size-3 shrink-0 text-lime" />{{ item }}
                      </li>
                    </ul>
                  </div>
                  <div>
                    <p class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-rose">Forbidden</p>
                    <ul class="mt-2 space-y-1.5">
                      <li v-for="item in activeLayer.forbids" :key="item" class="flex items-start gap-1.5 text-[11.5px] text-mist">
                        <UIcon name="i-lucide-x" class="mt-0.5 size-3 shrink-0 text-rose" />{{ item }}
                      </li>
                    </ul>
                  </div>
                </div>

                <div class="mt-5 flex flex-wrap gap-1.5">
                  <code
                    v-for="artifact in activeLayer.artifacts"
                    :key="artifact"
                    class="rounded-md border border-white/[0.07] bg-ink/60 px-2 py-1 font-mono text-[9.5px] text-faint"
                  >{{ artifact }}</code>
                </div>
              </Motion>
            </AnimatePresence>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
