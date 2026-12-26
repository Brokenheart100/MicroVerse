/**
 * Shared visual config for the sample-code UTabs used on /cqrs and /distributed.
 * Keeps both pages on the same Tailwind-driven tab strip as the design evolves.
 */
export const sampleTabUi = {
  list: 'gap-1 overflow-x-auto border-b border-white/[0.08] p-0 pb-px mb-0',
  trigger:
    'shrink-0 justify-center rounded-none px-4 py-3 text-left text-[13px] leading-[19.5px] data-[state=active]:text-white data-[state=inactive]:text-faint hover:data-[state=inactive]:not-disabled:text-mist',
  indicator: '-bottom-px h-0.5 rounded-none bg-gradient-to-r from-ion to-aqua',
}
