/** WAI-ARIA keyboard navigation for horizontal tabs with automatic activation. */
export function horizontalTabTarget(key: string, current: number, count: number) {
  if (key === 'ArrowRight') return (current + 1) % count
  if (key === 'ArrowLeft') return (current + count - 1) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}
