<script setup lang="ts">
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

const { t } = useI18n()

// Syntax colors are Tailwind arbitrary utilities, mapped from the tokenizer's
// token types instead of shipping a separate .tok-* stylesheet.
const tokenClasses: Record<string, string> = {
  comment: 'text-[#5f6885] italic',
  keyword: 'text-[#c792ea]',
  string: 'text-[#c3e88d]',
  number: 'text-[#f78c6c]',
  type: 'text-[#82aaff]',
  attr: 'text-[#ffcb6b]',
  func: 'text-[#89ddff]',
  punct: 'text-[#7f859e]',
  preproc: 'text-[#f07178]',
}

function tokenClass(type: CodeToken['type']) {
  return tokenClasses[type] ?? ''
}

const langLabel = computed(() =>
  props.lang === 'csharp' || props.lang === 'cs' ? 'C#' : props.lang.toUpperCase(),
)

const tokens = computed<CodeToken[]>(() => {
  if (props.highlight && (props.lang === 'csharp' || props.lang === 'cs')) return highlightCsharp(props.code)
  return [{ text: props.code, type: 'plain' }]
})

const lines = computed(() => props.code.replace(/\n$/, '').split('\n').length)
const maxHeightStyle = computed(() =>
  typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight,
)
const copied = ref(false)
const toast = useToast()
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
  toast.add({
    title: t('chrome.copiedTitle'),
    description: props.filename ?? 'snippet.cs',
    icon: 'i-lucide-clipboard-check',
    color: 'success',
    duration: 1800,
  })
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1800)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <!-- Code stays on an obsidian surface in both themes; the nested `.dark` class re-arms
       dark tokens and Nuxt UI styles for the header controls inside this island. -->
  <div
    data-code-window
    class="dark group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-[#0b0d16] to-[#070810] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_40px_100px_-50px_rgba(0,0,0,1)]"
  >
    <div v-if="showHeader" class="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
      <div class="flex gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
        <span class="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
        <span class="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
      </div>
      <div class="flex min-w-0 items-center gap-2">
        <UIcon name="i-lucide-terminal" class="size-3.5 shrink-0 text-faint" />
        <span class="truncate font-mono text-[11px] text-white/60">{{ filename ?? 'snippet.cs' }}</span>
      </div>
      <div class="ml-auto flex items-center gap-3">
        <UBadge color="neutral" variant="subtle" class="hidden sm:inline-flex">{{ langLabel }}</UBadge>
        <UTooltip :text="copied ? t('chrome.copiedTooltip') : t('chrome.copyTooltip')">
          <UButton
            color="neutral"
            variant="ghost"
            size="xs"
            :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
            :label="copied ? 'COPIED' : 'COPY'"
            :aria-label="copied ? t('chrome.copied') : t('chrome.copyCode')"
            class="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-mist hover:border-ion/40 hover:bg-white/[0.06] hover:text-white"
            :class="copied ? 'text-lime hover:text-lime' : ''"
            @click="copy"
          />
        </UTooltip>
      </div>
    </div>

    <div
      class="flex overflow-auto [scrollbar-color:#2a2447_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#241f3d]"
      :style="{ maxHeight: maxHeightStyle }"
    >
      <div
        aria-hidden="true"
        class="sticky left-0 shrink-0 select-none border-r border-white/[0.06] bg-[#07080f]/95 px-3 py-4 text-right font-mono text-[9.5px] leading-[21.5px] text-white/20 sm:text-[10.5px]"
      >
        <div v-for="n in lines" :key="n">{{ n }}</div>
      </div>
      <pre class="min-w-full flex-1 py-4 pl-4 pr-6 font-mono text-[11px] leading-[21.5px] text-[#d7dbea] sm:text-[12.5px]"><code><span
        v-for="(token, i) in tokens"
        :key="i"
        :class="tokenClass(token.type)"
      >{{ token.text }}</span></code></pre>
    </div>
  </div>
</template>
