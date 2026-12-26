<script setup lang="ts">
import { ubiquitousLanguage } from '~/data/ddd'
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <div class="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div class="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            index="02.2"
            kicker="Ubiquitous language"
            title="代码里的词，必须是业务里的词"
            lead="当工程师说 Order、领域专家说「订单」、数据库说 tb_order_entity 时，翻译成本会变成缺陷率。"
          />
          <div class="mt-6 rounded-xl border border-lime/15 bg-lime/[0.03] p-4">
            <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-lime/60">rule of thumb</p>
            <p class="mt-2 text-[12px] leading-relaxed text-white/55">
              如果一个概念无法用业务语言命名，它很可能不属于领域层，而是技术细节。
            </p>
          </div>
        </div>

        <div class="min-w-0 overflow-x-auto">
          <table class="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr class="border-b border-white/[0.1]">
                <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">术语</th>
                <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">含义</th>
                <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">代码形态</th>
                <th class="py-3 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">常见陷阱</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in ubiquitousLanguage" :key="row.term" class="group border-b border-white/[0.05] transition-colors duration-200 hover:bg-white/[0.02]">
                <td class="py-4 pr-4 align-top">
                  <span class="block text-[13px] text-white/90">{{ row.term }}</span>
                  <span class="mt-0.5 block font-mono text-[9.5px] text-white/30">{{ row.en }}</span>
                </td>
                <td class="max-w-[200px] py-4 pr-4 align-top text-[11.5px] leading-relaxed text-white/45">{{ row.meaning }}</td>
                <td class="py-4 pr-4 align-top">
                  <code class="font-mono text-[10px] text-aqua/65">{{ row.code }}</code>
                </td>
                <td class="max-w-[220px] py-4 align-top text-[11px] leading-relaxed text-rose/45">{{ row.trap }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
