<script setup lang="ts">
import { aggregateInvariants as rawAggregateInvariants } from '~/data/ddd'

const { tr, localize } = useContent()
const aggregateInvariants = localize(rawAggregateInvariants)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <div class="grid items-start gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
        <div class="min-w-0">
          <SectionHeading
            index="02.5"
            kicker="Lifecycle"
            :title="tr('状态机就是业务规则')"
            :lead="tr('每次状态迁移都必须由领域方法发起、经过守卫条件、并留下事件。没有「直接改字段」这条路径。')"
          />
          <div class="mt-8">
            <OrderLifecycle />
          </div>
        </div>

        <div class="lg:pt-24">
          <div class="space-y-3">
            <div v-for="(inv, i) in aggregateInvariants" :key="inv.title" class="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
              <div class="flex items-center gap-2.5">
                <span class="font-mono text-[10px] text-lime">0{{ i + 1 }}</span>
                <p class="text-[13px] text-white/90">{{ inv.title }}</p>
              </div>
              <p class="mt-1.5 pl-7 text-[11.5px] leading-relaxed text-mist">{{ inv.detail }}</p>
            </div>
            <div class="rounded-xl border border-aqua/15 bg-aqua/[0.03] p-4">
              <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-aqua">aggregate = transaction boundary</p>
              <p class="mt-2 text-[11.5px] leading-relaxed text-mist">
                {{ tr('一个事务只修改一个聚合实例。跨聚合的一致性交给 Saga，而不是数据库锁。') }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
