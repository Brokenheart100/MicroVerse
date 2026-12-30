<script setup lang="ts">
import { homeQuote as rawHomeQuote, orderSnippet as rawOrderSnippet } from '~/data/home'

const { tr, localize } = useContent()
const localePath = useLocalePath()
const homeQuote = localize(rawHomeQuote)
const orderSnippet = localize(rawOrderSnippet)

const quotePoints = [
  tr('私有 setter：外部无法绕过业务方法'),
  tr('领域事件：状态变更的副产品'),
  tr('Result 返回：失败是领域的一部分，不是异常'),
]
</script>

<template>
  <!-- ───────────────────────── code + quote ───────────────────────── -->
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <div class="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
        <RevealOnScroll>
          <CodeBlock :code="orderSnippet" filename="src/Services/Ordering/Nexus.Ordering.Domain/Orders/Order.cs" />
        </RevealOnScroll>

        <div class="flex flex-col justify-center">
          <RevealOnScroll>
            <p class="kicker">Domain first</p>
            <h2
              class="mt-4 font-display text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.1] tracking-tight text-white">
              {{ tr('让模型说话，') }}<br />{{ tr('让数据库闭嘴。') }}
            </h2>
            <p class="mt-5 text-[13.5px] leading-relaxed text-mist">
              {{ tr('聚合不是数据容器。它封装状态、守卫不变式、发布领域事件。') }}<span class="text-white/80"> Confirm() </span>{{ tr('不关心自己会被 EF Core 还是内存仓储持久化——它只负责保证「空订单不能确认」这件事永远成立。') }}
            </p>
            <ul class="mt-6 space-y-3">
              <li v-for="item in quotePoints" :key="item"
                class="flex items-start gap-2.5 text-[12.5px] text-mist">
                <span class="mt-1.5 h-1 w-1 shrink-0 rotate-45 bg-lime/70" />
                {{ item }}
              </li>
            </ul>
            <UButton :to="localePath('/ddd')" color="neutral" variant="ghost" size="sm" trailing-icon="i-lucide-arrow-right"
              :label="tr('展开 Order 聚合的完整实现')"
              class="mt-7 px-0 text-[12.5px] text-mist hover:bg-transparent hover:text-white" />
          </RevealOnScroll>
        </div>
      </div>

      <RevealOnScroll class="mt-16">
        <figure
          class="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-ink/50 bg-gradient-to-br from-white/[0.04] to-transparent p-8 backdrop-blur-xl sm:p-12">
          <span class="absolute -left-2 -top-6 font-display text-[120px] leading-none text-white/[0.07]">“</span>
          <blockquote
            class="relative max-w-3xl font-display text-[clamp(1.15rem,2.2vw,1.6rem)] font-light leading-relaxed text-white/80">
            {{ homeQuote.text }}
          </blockquote>
          <figcaption class="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-faint">{{ homeQuote.source
          }}</figcaption>
        </figure>
      </RevealOnScroll>
    </div>
  </section>
</template>
