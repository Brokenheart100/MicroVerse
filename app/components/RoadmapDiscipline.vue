<script setup lang="ts">
import { notes as rawNotes } from '~/data/roadmap'

const { tr, localize } = useContent()
const notes = localize(rawNotes)
</script>

<template>
  <section class="shell pb-20 sm:pb-24">
    <SectionHeading
      index="09.3"
      kicker="How to use it"
      :title="tr('四条使用原则')"
      :lead="tr('路线图最容易被误用成打卡清单。下面四条决定它能不能真的帮你省时间：先把它当地图，再选一条纵线走通，用项目验收，最后用取舍代替追新。')"
    />

    <div class="mt-10 grid gap-3 md:grid-cols-2">
      <RevealOnScroll v-for="(note, i) in notes" :key="note.id" :delay="i * 0.05" class="h-full">
        <UCard class="h-full transition-colors duration-300 hover:border-white/20" :ui="{ body: 'flex h-full flex-col p-5 sm:p-6' }">
          <div class="flex items-center justify-between gap-3">
            <span
              class="grid size-9 place-items-center rounded-xl border"
              :style="{ color: note.color, borderColor: withAlpha(note.color, 28), backgroundColor: withAlpha(note.color, 9) }"
            >
              <UIcon :name="note.icon" class="size-4" />
            </span>
            <span class="font-mono text-[10px] tracking-[0.18em] text-faint/60">{{ note.index }} / 04</span>
          </div>
          <h3 class="mt-4 font-display text-lg font-medium leading-snug text-white">{{ note.title }}</h3>
          <p class="mt-2.5 text-[13px] leading-relaxed text-mist">{{ note.detail }}</p>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
