<script setup lang="ts">
import { wolverineMiddleware as rawWolverineMiddleware } from '~/data/cqrs'

const { tr, localize } = useContent()
const wolverineMiddleware = localize(rawWolverineMiddleware)
</script>

<template>
  <section class="shell pb-20">
    <RevealOnScroll>
      <SectionHeading
        kicker="The pipeline"
        :title="tr('横切关注点，不进入用例')"
        :lead="tr('Wolverine 的中间件在编译期织入：请求穿过可观测性、校验、事务，最后才触达业务；没有运行时反射管道，也不需要实现接口或注册管道。')"
        index="3.1"
      />
    </RevealOnScroll>

    <div class="mt-10 grid gap-6 lg:grid-cols-[1.4fr,1fr]">
      <RevealOnScroll>
        <PipelinePlayer />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.1">
        <UCard class="h-full" :ui="{ body: 'p-6' }">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-lg text-white">{{ tr('中间件顺序很重要') }}</h3>
            <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">middleware</span>
          </div>
          <p class="mt-2 text-[13px] leading-relaxed text-faint">
            {{ tr('可观测性包住最外层；校验必须在事务之前；事务必须在处理器之前。Wolverine 在编译期生成这条链。') }}
          </p>
          <ol class="mt-6 space-y-5">
            <li v-for="middleware in wolverineMiddleware" :key="middleware.name" class="flex gap-4">
              <span class="font-mono text-[11px] text-ion-soft">{{ middleware.order }}</span>
              <div class="min-w-0 border-l border-line/70 pl-4">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-[12px] text-mist">{{ middleware.name }}</span>
                  <UBadge
                    color="neutral"
                    variant="subtle"
                    size="xs"
                    class="border border-line bg-transparent px-2 py-0.5 font-mono text-[9px] font-normal leading-[13.5px] tracking-wider text-faint ring-0"
                  >
                    {{ middleware.scope }}
                  </UBadge>
                </div>
                <p class="mt-1 text-[12px] leading-relaxed text-faint">{{ middleware.note }}</p>
              </div>
            </li>
          </ol>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
