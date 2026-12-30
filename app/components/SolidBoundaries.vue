<script setup lang="ts">
import { disciplineBoundaries as rawBoundaries } from '~/data/solid'

const { tr, localize } = useContent()
const boundaries = localize(rawBoundaries)
</script>

<template>
  <div class="mt-16 sm:mt-20">
    <div class="max-w-2xl">
      <div class="flex items-center gap-3">
        <span class="h-px w-7 bg-gradient-to-r from-transparent to-ion/70" />
        <span class="kicker">Discipline boundaries</span>
        <span class="font-mono text-[10px] tracking-[0.2em] text-faint/60">08.2 · boundaries</span>
      </div>
      <h3 class="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">{{ tr('三种纪律，各管一段') }}</h3>
      <p class="mt-3 text-sm leading-relaxed text-mist">{{ tr('SOLID 不是架构，也不是领域建模。把三者放在同一张桌子上，才能看清每条原则的管辖范围与止步之处。') }}</p>
    </div>

    <div class="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-dashed border-line/80 px-4 py-3 text-[12px] text-mist sm:px-5">
      <UIcon name="i-lucide-workflow" class="size-4 shrink-0 text-ion-soft" />
      <span><span class="font-display font-medium text-white">DDD</span> {{ tr('画出边界') }}</span>
      <UIcon name="i-lucide-arrow-right" class="size-3.5 shrink-0 text-faint" />
      <span><span class="font-display font-medium text-white">Clean Architecture</span> {{ tr('规定依赖向内') }}</span>
      <UIcon name="i-lucide-arrow-right" class="size-3.5 shrink-0 text-faint" />
      <span><span class="font-display font-medium text-white">SOLID</span> {{ tr('摆正每个类与端口') }}</span>
    </div>

    <div class="mt-4 grid gap-3 lg:grid-cols-3">
      <RevealOnScroll v-for="(item, i) in boundaries" :key="item.id" :delay="i * 0.06" class="h-full">
        <UCard class="group h-full transition-colors duration-300 hover:border-white/20" :ui="{ body: 'flex h-full flex-col p-5 sm:p-6' }">
          <span class="absolute inset-x-0 top-0 h-[2px]" :style="{ background: `linear-gradient(90deg, transparent, ${withAlpha(item.color, 65)}, transparent)` }" aria-hidden="true" />
          <div class="flex items-center gap-3">
            <span
              class="grid size-10 shrink-0 place-items-center rounded-xl border"
              :style="{ color: item.color, borderColor: withAlpha(item.color, 35), backgroundColor: withAlpha(item.color, 10) }"
            >
              <UIcon :name="item.icon" class="size-5" />
            </span>
            <div class="min-w-0">
              <h4 class="font-display text-lg font-medium leading-tight text-white">{{ item.label }}</h4>
              <p class="mt-1 font-mono text-[9px] uppercase tracking-[0.16em]" :style="{ color: item.color }">{{ item.en }}</p>
            </div>
          </div>

          <div class="mt-5 space-y-4">
            <div>
              <p class="font-mono text-[9.5px] uppercase tracking-[0.18em]" :style="{ color: item.color }">{{ tr('它负责') }}</p>
              <p class="mt-1.5 text-[13px] leading-relaxed text-white/85">{{ item.owns }}</p>
            </div>
            <div class="border-t border-line/60 pt-4">
              <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">
                <UIcon name="i-lucide-message-square-quote" class="size-3.5" />{{ tr('它会追问') }}
              </p>
              <p class="mt-1.5 text-[12.5px] leading-relaxed text-mist">{{ item.asks }}</p>
            </div>
            <div class="rounded-xl border border-dashed border-line/80 bg-panel/35 p-3.5">
              <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">
                <UIcon name="i-lucide-ban" class="size-3.5 text-rose/80" />{{ tr('它不负责') }}
              </p>
              <p class="mt-1.5 text-[12px] leading-relaxed text-mist">{{ item.caution }}</p>
            </div>
          </div>
        </UCard>
      </RevealOnScroll>
    </div>
  </div>
</template>
