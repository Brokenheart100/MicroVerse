<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('测试 · 先写失败，再写正确'),
  description: () => tr('C# 标准测试流程：三个反馈环、四层测试、五道门交互播放器、AAA 测试解剖、xUnit v3 / Shouldly / NetArchTest / Testcontainers 规范源码与 CI 门禁。'),
})
</script>

<template>
  <div>
    <PageHeader
      index="07"
      kicker="Testing protocol"
      :title="tr('先写失败，再写正确')"
      :lead="tr('C# 标准测试流程不是“写完再补测试”，而是一条分级反馈链：内圈用毫秒级单测驱动设计，中圈用架构测试守住依赖方向，外圈用 Testcontainers 验证真实事务与 Outbox，最后由 CI 门禁决定能不能合并。')"
      :meta="['4 test layers', '5 workflow gates', '5 canonical files', 'xUnit v3 + Shouldly']"
    />

    <TestingStrategy />
    <TestingWorkflow />
    <TestingAnatomy />
    <TestingSamples />
    <TestingCi />
    <TestingPitfalls />

    <ChapterNav current="/testing" />
  </div>
</template>
