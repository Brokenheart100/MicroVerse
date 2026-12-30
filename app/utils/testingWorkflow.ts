// Static workflow style maps shared by TestingWorkflow.vue.
export type PlayerState = 'idle' | 'running' | 'passed' | 'failed'
export type StageStatus = 'pending' | 'active' | 'passed' | 'failed' | 'skipped'
export type CliTone = 'cmd' | 'dim' | 'hint' | 'run' | 'pass' | 'gate' | 'fail' | 'detail' | 'blocked' | 'skipped' | 'final'

export interface CliLine {
  text: string
  tone: CliTone
  cursor?: boolean
}

export const toneClass: Record<CliTone, string> = {
  cmd: 'text-mist/90', dim: 'text-faint', hint: 'text-mist/80', run: 'text-aqua', pass: 'text-lime/85',
  gate: 'text-lime', fail: 'text-rose font-medium', detail: 'text-rose/75', blocked: 'text-rose font-semibold',
  skipped: 'pt-1 text-faint', final: 'pt-1 text-lime font-semibold',
}

export const statusStyles: Record<StageStatus, { row: string; circle: string; line: string; label: string; proves: string }> = {
  pending: { row: '', circle: 'border-line bg-white/[0.02] text-faint', line: 'bg-white/[0.07]', label: 'text-mist', proves: 'text-faint' },
  active: { row: 'bg-ion/[0.07] ring-1 ring-inset ring-ion/20', circle: 'border-ion bg-ion text-on-accent shadow-[0_0_18px_color-mix(in_srgb,var(--nx-ion)_65%,transparent)]', line: 'bg-ion/40', label: 'text-white', proves: 'text-white/90' },
  passed: { row: '', circle: 'border-lime/50 bg-lime/10 text-lime', line: 'bg-lime/25', label: 'text-white/85', proves: 'text-mist' },
  failed: { row: 'bg-rose/[0.07] ring-1 ring-inset ring-rose/25', circle: 'border-rose/60 bg-rose/15 text-rose', line: 'bg-rose/35', label: 'text-rose', proves: 'text-rose/85' },
  skipped: { row: 'opacity-85 dark:opacity-45', circle: 'border-white/[0.06] text-faint', line: 'bg-white/[0.07]', label: 'text-mist', proves: 'text-faint' },
}
