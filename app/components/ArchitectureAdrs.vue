<script setup lang="ts">
import { adrs } from '~/data/architecture'
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="01.5"
        kicker="Decision records"
        title="六个已经付过代价的决定"
        lead="架构不是画出来的，是选出来的。每条 ADR 都记录「选了什么、为什么、以及代价是什么」。"
      />

      <div class="mt-12 space-y-3">
        <RevealOnScroll v-for="(adr, i) in adrs" :key="adr.id" :delay="i * 0.04">
          <UCard as="article" class="group" :ui="{ body: 'grid gap-4 sm:grid-cols-[110px_1fr] sm:gap-8' }">
            <div>
              <span class="font-mono text-[10px] tracking-[0.18em] text-ion-soft/70">{{ adr.id }}</span>
              <p class="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/20">accepted</p>
            </div>
            <div>
              <h3 class="font-display text-[17px] font-medium tracking-tight text-white sm:text-lg">{{ adr.title }}</h3>
              <p class="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-white/55">{{ adr.decision }}</p>
              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="rounded-lg border border-white/[0.06] bg-white/[0.015] px-3.5 py-3">
                  <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-aqua/55">为什么</p>
                  <p class="mt-1.5 text-[11.5px] leading-relaxed text-white/45">{{ adr.why }}</p>
                </div>
                <div class="rounded-lg border border-white/[0.06] bg-white/[0.015] px-3.5 py-3">
                  <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-amber/55">代价</p>
                  <p class="mt-1.5 text-[11.5px] leading-relaxed text-white/45">{{ adr.cost }}</p>
                </div>
              </div>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
