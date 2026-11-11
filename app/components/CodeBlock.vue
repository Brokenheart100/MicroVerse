<script setup lang="ts">
import { Check, Copy, Terminal } from 'lucide-vue-next'
import { highlightCsharp, type CodeToken } from '~/utils/highlight'

const props = withDefaults(
  defineProps<{
    code: string
    filename?: string
    lang?: string
    maxHeight?: string | number
    showHeader?: boolean
    highlight?: boolean
  }>(),
  { lang: 'csharp', showHeader: true, highlight: true, maxHeight: undefined },
)

const langLabel = computed(() => {
  const map: Record<string, string> = {
    csharp: 'C#',
    cs: 'C#',
    bash: 'shell',
    shell: 'shell',
    json: 'json',
    xml: 'xml',
    sql: 'sql',
    yaml: 'yaml',
    ts: 'TypeScript',
    text: 'text',
  }
  return map[props.lang] ?? props.lang
})

const tokens = computed<CodeToken[]>(() => {
  if (props.highlight && (props.lang === 'csharp' || props.lang === 'cs')) return highlightCsharp(props.code)
  return [{ text: props.code, type: 'plain' }]
})

const lines = computed(() => props.code.replace(/\n$/, '').split('\n').length)
const maxHeightStyle = computed(() =>
  typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight,
)
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
  } catch {
    const area = document.createElement('textarea')
    area.value = props.code
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1800)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="code-window group relative">
    <div v-if="showHeader" class="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
      <div class="flex gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
        <span class="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
        <span class="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
      </div>
      <div class="flex min-w-0 items-center gap-2">
        <Terminal class="h-3.5 w-3.5 shrink-0 text-faint" />
        <span class="truncate font-mono text-[11px] text-white/60">{{ filename ?? 'snippet.cs' }}</span>
      </div>
      <div class="ml-auto flex items-center gap-3">
        <span class="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-faint sm:block">{{ langLabel }}</span>
        <button
          class="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-mist transition hover:border-ion/40 hover:text-white"
          :aria-label="copied ? '已复制' : '复制代码'"
          @click="copy"
        >
          <component :is="copied ? Check : Copy" class="h-3 w-3" :class="copied ? 'text-lime' : ''" />
          {{ copied ? 'COPIED' : 'COPY' }}
        </button>
      </div>
    </div>

    <div class="scroll-thin flex overflow-auto" :style="{ maxHeight: maxHeightStyle }">
      <div
        aria-hidden="true"
        class="sticky left-0 shrink-0 select-none border-r border-white/[0.06] bg-[#07080f]/95 px-3 py-4 text-right font-mono text-[9.5px] text-white/20 sm:text-[10.5px]"
        style="line-height: 21.5px"
      >
        <div v-for="n in lines" :key="n">{{ n }}</div>
      </div>
      <pre class="min-w-full flex-1 py-4 pl-4 pr-6 font-mono text-[11px] text-[#d7dbea] sm:text-[12.5px]" style="line-height: 21.5px"><code><span
        v-for="(token, i) in tokens"
        :key="i"
        :class="token.type === 'plain' ? '' : `tok-${token.type}`"
      >{{ token.text }}</span></code></pre>
    </div>
  </div>
</template>
