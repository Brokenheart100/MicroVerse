/** Alpha-composite a theme-aware color token (hex or CSS variable) without string concatenation. */
export function withAlpha(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`
}
