<script setup lang="ts">
import { computed, ref } from 'vue'
import { cqrsSamples as rawCqrsSamples } from '~/data/cqrs'
import { sampleTabUi } from '~/utils/sampleTabs'

const { tr, localize } = useContent()
const cqrsSamples = localize(rawCqrsSamples)

const activeSample = ref<string | number>(cqrsSamples[0]!.id)
const sample = computed(() => cqrsSamples.find((item) => item.id === activeSample.value) ?? cqrsSamples[0]!)

const sampleTabs = computed(() => cqrsSamples.map((item) => ({ label: item.label, value: item.id })))
</script>

<template>
  <section class="shell pb-20">
    <RevealOnScroll>
      <SectionHeading
        kicker="Implementation"
        :title="tr('四种角色，四段代码')"
        :lead="tr('命令、中间件、查询、投影器。每一段都只做一件事，且可以被单独测试。')"
        index="3.2"
      />
    </RevealOnScroll>

    <RevealOnScroll :delay="0.08">
      <div class="mt-10">
        <UTabs
          v-model="activeSample"
          :items="sampleTabs"
          :content="false"
          variant="link"
          color="primary"
          :ui="sampleTabUi"
        />

        <p class="mt-5 max-w-3xl text-sm leading-relaxed text-mist">{{ sample.note }}</p>

        <div class="mt-5">
          <CodeBlock
            :key="sample.id"
            :code="sample.code"
            :filename="sample.file"
            :max-height="620"
          />
        </div>
      </div>
    </RevealOnScroll>
  </section>
</template>
