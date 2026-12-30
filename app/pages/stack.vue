<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('技术栈 · 选型即约束'),
  description: () => tr('Aurora Commerce 的 .NET 技术栈：运行时、接口、数据、消息、可观测性、测试与交付的完整取舍。'),
})
</script>

<template>
  <div>
    <PageHeader index="05" kicker="Stack & Opinions" :title="tr('选型即约束')"
      :lead="tr('技术栈不是品牌墙。每一个包都带来能力，也带来升级、漏洞与团队学习成本。这一页记录我们选了什么，以及拒绝了什么。')"
      :meta="[tr('30 个选型'), tr('12 条版本基线'), tr('8 个类别')]" />

    <StackCatalog />
    <StackReasons />
    <StackVersions />
    <StackRejected />
    <StackRules />

    <ChapterNav current="/stack" />
  </div>
</template>
