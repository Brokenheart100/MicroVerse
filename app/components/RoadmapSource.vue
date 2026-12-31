<script setup lang="ts">
import { source as rawSource, sourceLinks as rawLinks } from '~/data/roadmap'

const { tr, localize } = useContent()
const source = localize(rawSource)
const links = localize(rawLinks)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="09.4"
        kicker="Source & license"
        :title="tr('来源与许可')"
        :lead="tr('这张路线图不是我们的原创：主题结构与顺序来自开源社区，这里只做了重新分组、中文说明与站内映射。引用与再分发请遵循原仓库的许可。')"
      />

      <RevealOnScroll class="mt-10 block">
        <UCard :ui="{ body: 'p-6 sm:p-8' }">
          <div class="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{{ tr('来源仓库') }}</p>
              <h3 class="mt-2 font-display text-2xl font-semibold leading-tight text-white">{{ source.name }}</h3>
              <p class="mt-1.5 text-[13px] text-mist">
                {{ source.author }} · {{ tr('2026 版') }} · {{ source.license }}
              </p>
              <p class="mt-4 max-w-xl text-[13px] leading-relaxed text-mist">{{ source.note }}</p>
              <div class="mt-5 flex flex-wrap gap-2">
                <UBadge color="neutral" variant="subtle">{{ source.license }}</UBadge>
                <UBadge color="neutral" variant="subtle">{{ tr('结构整理，非原文翻译') }}</UBadge>
              </div>
            </div>

            <div>
              <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{{ tr('延伸阅读') }}</p>
              <ul class="mt-3 space-y-2">
                <li v-for="link in links" :key="link.href">
                  <UButton
                    :to="link.href"
                    target="_blank"
                    rel="noopener"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    block
                    :leading-icon="link.icon"
                    trailing-icon="i-lucide-arrow-up-right"
                    :label="link.label"
                    class="justify-start rounded-xl border border-line/70 bg-ink/40 px-3.5 py-2.5 text-left text-[12.5px] font-normal text-mist transition-colors hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
                    :ui="{ label: 'flex-1 text-left', trailingIcon: 'size-3.5 shrink-0 text-faint' }"
                  />
                </li>
              </ul>
            </div>
          </div>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
