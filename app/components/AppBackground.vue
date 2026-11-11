<template>
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
    <!-- base wash -->
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,#141126_0%,#07080f_55%,#05060b_100%)]" />

    <!-- aurora blobs -->
    <div
      class="absolute -left-[18%] -top-[18%] h-[62vw] w-[62vw] rounded-full bg-ion/18 blur-[120px] animate-drift"
      style="animation-duration: 34s"
    />
    <div
      class="absolute -right-[22%] top-[8%] h-[54vw] w-[54vw] rounded-full bg-aqua/10 blur-[130px] animate-drift"
      style="animation-duration: 44s; animation-direction: reverse"
    />
    <div
      class="absolute bottom-[-30%] left-[22%] h-[52vw] w-[52vw] rounded-full bg-[#2b1f66]/40 blur-[140px] animate-drift"
      style="animation-duration: 52s"
    />

    <!-- grid -->
    <div class="grid-fade absolute inset-0 opacity-70" />
    <div class="dot-grid absolute inset-0 opacity-35" />

    <!-- top spotlight -->
    <div class="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgb(124_92_255/0.16),transparent_70%)]" />

    <!-- noise -->
    <div
      class="absolute inset-0 opacity-[0.05] mix-blend-soft-light"
      style="
        background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E&quot;);
      "
    />

    <!-- edge vignette -->
    <div class="absolute inset-0 shadow-[inset_0_0_220px_80px_rgba(0,0,0,0.65)]" />
  </div>
</template>
