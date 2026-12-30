// Nuxt UI runtime configuration. Tailwind tokens live in assets/css/main.css;
// this file maps the NEXUS brand onto Nuxt UI's semantic color aliases and
// themes the shared primitives so every U* component inherits the active look.

// Mirrors the bespoke .panel surface as utilities so Nuxt UI Card can replace
// hand-written panels without visual drift.
// Theme-reactive glass: `white` flips to ink in light mode, so the same utility
// list renders dark glass on obsidian and frosted paper on the daylight palette.
const panelRoot = [
  'relative overflow-hidden rounded-[1.25rem] border border-white/[0.08]',
  'bg-ink/72 bg-linear-to-b from-white/[0.045] to-white/[0.012]',
  'shadow-[0_24px_60px_-40px_var(--nx-card-shadow)]',
  'backdrop-blur-xl ring-0 ring-transparent divide-y-0',
].join(' ')

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'ion',
      secondary: 'cyan',
      success: 'lime',
      info: 'cyan',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    button: {
      slots: {
        base: 'rounded-full font-medium',
      },
    },
    badge: {
      slots: {
        base: 'font-mono uppercase tracking-[0.08em]',
      },
      variants: {
        size: {
          xs: { base: 'rounded-full' },
          sm: { base: 'rounded-full' },
          md: { base: 'rounded-full' },
          lg: { base: 'rounded-full' },
          xl: { base: 'rounded-full' },
        },
      },
      defaultVariants: {
        color: 'neutral',
        variant: 'subtle',
        size: 'sm',
      },
    },
    card: {
      slots: {
        root: panelRoot,
        header: 'px-5 py-4 sm:px-6',
        title: 'font-display text-lg font-medium tracking-tight text-highlighted',
        description: 'mt-1 text-[12.5px] leading-relaxed text-dimmed',
        body: 'p-5 sm:p-6',
        footer: 'px-5 py-4 sm:px-6',
      },
      // Nuxt UI's built-in variants add their own bg/ring/divide classes; map all of
      // them onto the glass surface so every UCard stays consistent.
      variants: {
        variant: {
          solid: { root: panelRoot },
          outline: { root: panelRoot },
          soft: { root: panelRoot },
          subtle: { root: panelRoot },
        },
      },
    },
  },
})
