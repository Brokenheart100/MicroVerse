<script setup lang="ts">
import { computed, ref } from 'vue'
import { testingSamples as rawTestingSamples } from '~/data/testing'
import { sampleTabUi } from '~/utils/sampleTabs'

const { tr, localize } = useContent()
const localePath = useLocalePath()
const testingSamples = localize(rawTestingSamples)

const activeSample = ref<string | number>(testingSamples[0]!.id)
const sample = computed(() => testingSamples.find((item) => item.id === activeSample.value) ?? testingSamples[0]!)

// 徽标语义色与测试分层呼应：领域单测=lime、应用用例=ion、架构门禁=amber、集成=aqua。
// 语义色仍传给 UBadge；badgeClass 用主题 token 覆盖浅色下偏亮的语义色，保证小字号可读。
const sampleTones = {
  domain: { color: 'success', icon: 'i-lucide-flask-conical', badgeClass: 'border-lime/20 bg-lime/[0.07] text-lime' },
  application: { color: 'primary', icon: 'i-lucide-layers', badgeClass: 'border-ion/25 bg-ion/[0.08] text-ion-soft' },
  architecture: { color: 'warning', icon: 'i-lucide-shield-check', badgeClass: 'border-amber/25 bg-amber/[0.08] text-amber' },
  fixture: { color: 'info', icon: 'i-lucide-container', badgeClass: 'border-aqua/25 bg-aqua/[0.08] text-aqua' },
  integration: { color: 'info', icon: 'i-lucide-test-tube-diagonal', badgeClass: 'border-aqua/25 bg-aqua/[0.08] text-aqua' },
} as const
const tone = computed(() => sampleTones[sample.value.id])

const sampleTabs = computed(() => testingSamples.map(({ label, id }) => ({ label, value: id })))
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <RevealOnScroll>
        <SectionHeading
          index="07.4"
          kicker="Test code"
          :title="tr('每一层，都拿得出证据')"
          :lead="tr('从毫秒级聚合单测到 Testcontainers 集成验证：五段规范源码，全部与 /code 中的版本逐字一致。先读测试，再读实现，你会更清楚每一层的边界在哪里。')"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="mt-10 min-w-0">
          <UTabs
            v-model="activeSample"
            :items="sampleTabs"
            :content="false"
            variant="link"
            color="primary"
            :ui="sampleTabUi"
          />

          <UCard class="mt-5" :ui="{ body: 'p-0 sm:p-0' }">
            <div class="grid lg:grid-cols-[1.08fr_0.92fr]">
              <div class="flex min-w-0 flex-col gap-3.5 p-4 sm:p-5">
                <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <UBadge
                    :color="tone.color"
                    variant="subtle"
                    :leading-icon="tone.icon"
                    class="max-w-full rounded-md border px-2 py-1 text-[10px] font-normal tracking-[0.05em] ring-0"
                    :class="tone.badgeClass"
                  >{{ sample.layerLabel }}</UBadge>
                  <span class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">{{ sample.en }}</span>
                </div>
                <p class="min-h-[82px] max-w-2xl text-[12.5px] leading-relaxed text-mist sm:min-h-[43px] sm:text-[13px]">{{ sample.note }}</p>
              </div>

              <div class="flex min-w-0 flex-col gap-3.5 border-t border-white/[0.06] p-4 sm:p-5 lg:border-l lg:border-t-0">
                <div class="min-w-0">
                  <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Source file</p>
                  <p class="mt-1.5 flex items-start gap-2 font-mono text-[11px] leading-relaxed text-mist">
                    <UIcon name="i-lucide-file-code-2" class="mt-0.5 size-3.5 shrink-0 text-ion-soft" aria-hidden="true" />
                    <span class="min-w-0 break-all">{{ sample.file }}</span>
                  </p>
                </div>
                <div class="min-w-0">
                  <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Run locally</p>
                  <code class="mt-1.5 flex min-h-[69px] items-start gap-2 rounded-lg border border-white/[0.06] bg-panel/70 px-3 py-2 font-mono text-[10.5px] leading-relaxed text-aqua sm:min-h-[52px]">
                    <UIcon name="i-lucide-terminal" class="mt-0.5 size-3.5 shrink-0 text-aqua" aria-hidden="true" />
                    <span class="min-w-0 whitespace-pre-wrap break-all"><span class="mr-1.5 select-none text-faint">$</span>{{ sample.command }}</span>
                  </code>
                </div>
              </div>
            </div>
          </UCard>

          <div class="mt-5 min-w-0">
            <CodeBlock
              :key="sample.id"
              :code="sample.code"
              :filename="sample.name"
              :max-height="620"
            />
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p class="flex items-start gap-2 text-[11.5px] leading-relaxed text-faint">
              <UIcon name="i-lucide-info" class="mt-0.5 size-3.5 shrink-0 text-aqua/80" aria-hidden="true" />
              <span>{{ tr('每段样例都可一键复制；读完测试，去') }}<code class="font-mono text-[10.5px] text-aqua">/code</code>{{ tr('对照它们守护的实现。') }}</span>
            </p>
            <UButton
              :to="localePath('/code')"
              color="neutral"
              variant="ghost"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              :label="tr('去 /code 读实现')"
              class="px-0 text-[12px] text-mist hover:bg-transparent hover:text-white"
            />
          </div>
        </div>
      </RevealOnScroll>
    </div>
  </section>
</template>
