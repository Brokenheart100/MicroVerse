<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('SOLID · 让变化只向一处发生'),
  description: () =>
    tr('SOLID 五原则：用 Ordering 的 Order、PlaceOrderHandler 与端口适配器，讲清单一职责、开闭、里氏替换、接口隔离与依赖倒置；四类变化场景、SOLID 与整洁架构及 DDD 的边界，以及六个常见反模式。'),
})
</script>

<template>
  <div>
    <PageHeader
      index="08"
      kicker="SOLID Principles"
      :title="tr('让变化只向一处发生')"
      :lead="tr('SOLID 不是五条背下来的口诀，而是整洁架构与 DDD 在类与模块尺度上的施工规范：把「为什么变」和「变成什么」隔开，让依赖指向抽象，让新能力以追加代码的方式到来。它不替代架构与领域建模——它负责把两者落到每一个类、端口和构造函数上。')"
      :meta="['5 principles', '4 change scenarios', '3 discipline boundaries', '6 anti-patterns', '1 dependency direction']"
    />

    <SolidPrinciples />
    <SolidInPractice />
    <SolidPitfalls />

    <ChapterNav current="/solid" />
  </div>
</template>
