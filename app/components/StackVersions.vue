<script setup lang="ts">
import { versions as rawVersions } from '~/data/stack'

const { tr, localize } = useContent()
const versions = localize(rawVersions)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading kicker="Version baseline" :title="tr('把版本写进仓库')"
        :lead="tr('示例基线；真实项目由 Directory.Packages.props 统一管理，升级时一次改版本、全仓验证。')" index="5.2" />
    </RevealOnScroll>

    <RevealOnScroll :delay="0.08">
      <div
        class="mt-10 overflow-x-auto rounded-2xl border border-line [scrollbar-width:thin] [scrollbar-color:var(--nx-scroll-thumb)_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--nx-scroll-thumb)]">
        <table class="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr class="border-b border-line bg-white/[0.03]">
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-mist">
                {{ tr('组件') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-mist">
                {{ tr('包') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-mist">
                {{ tr('版本') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-mist">
                {{ tr('渠道') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-mist">
                {{ tr('备注') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in versions" :key="row.package"
              class="border-b border-line/60 transition-colors last:border-0 hover:bg-white/[0.02]">
              <td class="px-5 py-3.5 text-[13px] text-white">{{ row.component }}</td>
              <td class="px-5 py-3.5 font-mono text-[11px] text-ion-soft">{{ row.package }}</td>
              <td class="px-5 py-3.5 font-mono text-[11px] text-mist">{{ row.version }}</td>
              <td class="px-5 py-3.5">
                <UBadge :color="row.channel === 'LTS' ? 'success' : 'neutral'" variant="soft" size="sm"
                  class="border px-2 py-0.5 text-[9px] font-normal leading-normal normal-case tracking-normal" :class="row.channel === 'LTS'
                    ? 'border-lime/40 bg-lime/[0.07] text-lime'
                    : 'border-line bg-transparent text-mist'">
                  {{ row.channel }}
                </UBadge>
              </td>
              <td class="px-5 py-3.5 text-[12px] text-mist/90">{{ row.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </RevealOnScroll>
  </section>
</template>
