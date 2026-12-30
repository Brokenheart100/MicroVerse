<script setup lang="ts">
import { readConcerns as rawReadConcerns, writeConcerns as rawWriteConcerns } from '~/data/cqrs'

const { tr, localize } = useContent()
const readConcerns = localize(rawReadConcerns)
const writeConcerns = localize(rawWriteConcerns)
</script>

<template>
  <section class="shell pb-16">
    <div class="grid gap-5 lg:grid-cols-2">
      <RevealOnScroll>
        <UCard as="article" class="group h-full" :ui="{ body: 'p-6 sm:p-8' }">
          <div class="flex items-center justify-between">
            <UBadge color="primary" variant="subtle" class="ring-ion/40">WRITE SIDE</UBadge>
            <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">commands</span>
          </div>
          <h2 class="mt-6 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
            {{ tr('为正确性而设计') }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-mist">
            {{ tr('一个命令要么完整成功，要么完全不发生。写模型只回答一个问题：这次状态改变是否合法？') }}
          </p>
          <ul class="mt-6 space-y-3">
            <li v-for="item in writeConcerns" :key="item" class="flex items-start gap-3 text-sm text-mist">
              <UIcon name="i-lucide-shield-check" class="mt-0.5 size-4 shrink-0 text-lime" />
              {{ item }}
            </li>
          </ul>
          <div class="mt-7 flex flex-wrap gap-2 font-mono text-[10px] text-faint">
            <span class="rounded border border-line px-2 py-1">POST /orders</span>
            <span class="rounded border border-line px-2 py-1">Wolverine</span>
            <span class="rounded border border-line px-2 py-1">EF Core</span>
            <span class="rounded border border-line px-2 py-1">Outbox</span>
          </div>
          <div class="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-ion/15 blur-3xl transition-opacity group-hover:opacity-100" />
        </UCard>
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <UCard as="article" class="group h-full" :ui="{ body: 'p-6 sm:p-8' }">
          <div class="flex items-center justify-between">
            <UBadge color="secondary" variant="subtle" class="ring-aqua/40">READ SIDE</UBadge>
            <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">queries</span>
          </div>
          <h2 class="mt-6 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
            {{ tr('为形状而设计') }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-mist">
            {{ tr('查询不是“加载聚合再挑字段”。它直接读一张为界面准备好的表，一条 SQL 返回整个页面所需的数据。') }}
          </p>
          <ul class="mt-6 space-y-3">
            <li v-for="item in readConcerns" :key="item" class="flex items-start gap-3 text-sm text-mist">
              <UIcon name="i-lucide-gauge" class="mt-0.5 size-4 shrink-0 text-aqua" />
              {{ item }}
            </li>
          </ul>
          <div class="mt-7 flex flex-wrap gap-2 font-mono text-[10px] text-faint">
            <span class="rounded border border-line px-2 py-1">GET /orders/{id}</span>
            <span class="rounded border border-line px-2 py-1">Dapper</span>
            <span class="rounded border border-line px-2 py-1">order_details</span>
            <span class="rounded border border-line px-2 py-1">read replica</span>
          </div>
          <div class="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-aqua/10 blur-3xl" />
        </UCard>
      </RevealOnScroll>
    </div>

    <div class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-line/80 px-5 py-4">
      <p class="text-sm text-faint">
        <span class="text-mist">{{ tr('同一个真相：') }}</span>{{ tr('写侧产生事件，读侧消费事件。两侧不共享表，也不共享事务。') }}
      </p>
      <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
        <UIcon name="i-lucide-database" class="size-3.5 text-ion-soft" />
        write db
        <UIcon name="i-lucide-arrow-right" class="size-3.5" />
        <UIcon name="i-lucide-refresh-cw" class="size-3.5 text-aqua" />
        projection
        <UIcon name="i-lucide-arrow-right" class="size-3.5" />
        <UIcon name="i-lucide-database" class="size-3.5 text-aqua" />
        read db
      </div>
    </div>
  </section>
</template>
