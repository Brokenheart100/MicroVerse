<template>
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
    <!-- Daylight observatory: warm paper, soft violet/aqua aurora, hairline grid. -->
    <div class="dark:hidden">
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,#ffffff_0%,#f8f5ee_55%,#f1ede3_100%)]" />
      <div class="absolute -left-[18%] -top-[18%] h-[62vw] w-[62vw] animate-drift rounded-full bg-ion/18 blur-[120px] [animation-duration:34s] motion-reduce:animate-none" />
      <div class="absolute -right-[22%] top-[8%] h-[54vw] w-[54vw] animate-drift rounded-full bg-aqua/12 blur-[130px] [animation-duration:44s] [animation-direction:reverse] motion-reduce:animate-none" />
      <div class="absolute bottom-[-30%] left-[22%] h-[52vw] w-[52vw] animate-drift rounded-full bg-amber/15 blur-[140px] [animation-duration:52s] motion-reduce:animate-none" />
      <div class="absolute inset-0 bg-[linear-gradient(to_right,var(--nx-grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--nx-grid-line)_1px,transparent_1px)] bg-[size:64px_64px] opacity-80 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_10%,transparent_75%)]" />
      <div class="absolute inset-0 bg-[radial-gradient(var(--nx-grid-dot)_1px,transparent_1px)] bg-[size:22px_22px] opacity-30 [mask-image:radial-gradient(ellipse_65%_65%_at_50%_45%,#000_0%,transparent_78%)]" />
      <div class="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgb(124_92_255/0.12),transparent_70%)]" />
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cfilter%20id%3D%27n%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.8%27%20numOctaves%3D%274%27%20stitchTiles%3D%27stitch%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27220%27%20height%3D%27220%27%20filter%3D%27url%28%23n%29%27%2F%3E%3C%2Fsvg%3E')] opacity-[0.035] mix-blend-multiply" />
      <div class="absolute inset-0 shadow-[inset_0_0_220px_60px_rgba(120,100,60,0.08)]" />
    </div>

    <!-- Obsidian observatory (default dark theme). -->
    <div class="hidden dark:block">
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,#141126_0%,#07080f_55%,#05060b_100%)]" />
      <div class="absolute -left-[18%] -top-[18%] h-[62vw] w-[62vw] animate-drift rounded-full bg-ion/18 blur-[120px] [animation-duration:34s] motion-reduce:animate-none" />
      <div class="absolute -right-[22%] top-[8%] h-[54vw] w-[54vw] animate-drift rounded-full bg-aqua/10 blur-[130px] [animation-duration:44s] [animation-direction:reverse] motion-reduce:animate-none" />
      <div class="absolute bottom-[-30%] left-[22%] h-[52vw] w-[52vw] animate-drift rounded-full bg-[#2b1f66]/40 blur-[140px] [animation-duration:52s] motion-reduce:animate-none" />
      <div class="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:64px_64px] opacity-70 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_10%,transparent_75%)]" />
      <div class="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] bg-[size:22px_22px] opacity-35 [mask-image:radial-gradient(ellipse_65%_65%_at_50%_45%,#000_0%,transparent_78%)]" />
      <div class="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgb(124_92_255/0.16),transparent_70%)]" />
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cfilter%20id%3D%27n%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.8%27%20numOctaves%3D%274%27%20stitchTiles%3D%27stitch%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27220%27%20height%3D%27220%27%20filter%3D%27url%28%23n%29%27%2F%3E%3C%2Fsvg%3E')] opacity-[0.05] mix-blend-soft-light" />
      <div class="absolute inset-0 shadow-[inset_0_0_220px_80px_rgba(0,0,0,0.65)]" />
    </div>
  </div>
</template>
