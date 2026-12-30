<script setup lang="ts">
import { ubiquitousLanguage as rawUbiquitousLanguage } from '~/data/ddd'

const { tr, localize } = useContent()
const ubiquitousLanguage = localize(rawUbiquitousLanguage)

/** English mode can localize a Chinese term into the same word as its English label; keep one subtitle then. */
function sameLabel(a: string, b: string) {
  return a.toLowerCase().replace(/\s+/g, '') === b.toLowerCase().replace(/\s+/g, '')
}
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <div class="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div class="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            index="02.2"
            kicker="Ubiquitous language"
            :title="tr('代码里的词，必须是业务里的词')"
            :lead="tr('当工程师说 Order、领域专家说「订单」、数据库说 tb_order_entity 时，翻译成本会变成缺陷率。')"
          />
          <div class="mt-6 rounded-xl border border-lime/15 bg-lime/[0.03] p-4">
            <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-lime">rule of thumb</p>
            <p class="mt-2 text-[12px] leading-relaxed text-mist">
              {{ tr('如果一个概念无法用业务语言命名，它很可能不属于领域层，而是技术细节。') }}
            </p>
          </div>
        </div>

        <div class="min-w-0 overflow-x-auto">
          <table class="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr class="border-b border-line">
                <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-faint">{{ tr('术语') }}</th>
                <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-faint">{{ tr('含义') }}</th>
                <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-faint">{{ tr('代码形态') }}</th>
                <th class="py-3 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-faint">{{ tr('常见陷阱') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in ubiquitousLanguage" :key="row.term" class="group border-b border-line/70 transition-colors duration-200 last:border-0 hover:bg-white/[0.025]">
                <td class="py-4 pr-4 align-top">
                  <span class="block text-[13px] text-white/90">{{ row.term }}</span>
                  <span v-if="!sameLabel(row.term, row.en)" class="mt-0.5 block font-mono text-[9.5px] text-faint">{{ row.en }}</span>
                </td>
                <td class="max-w-[200px] py-4 pr-4 align-top text-[11.5px] leading-relaxed text-mist">{{ row.meaning }}</td>
                <td class="py-4 pr-4 align-top">
                  <code class="font-mono text-[10px] text-aqua">{{ row.code }}</code>
                </td>
                <td class="max-w-[220px] py-4 align-top text-[11px] leading-relaxed text-rose">{{ row.trap }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
