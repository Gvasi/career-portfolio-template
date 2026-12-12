import { feeds } from '@/components/sections/HowIWork/simulationModels'

// One row per expected (zone, interval) in each fictional scenario. The grid
// stays intact when a reading fails to arrive. NULL, unlike zero, is unknown.
export const variants = ['missing', 'zero', 'restored'] as const
export type Variant = typeof variants[number]
export const declineThreshold = 20
const westAfter = {
  missing: [null, null, null, null, null, null],
  zero: [0, 0, 0, 0, 0, 0],
  restored: [80, 81, 75, 78, 78, 74],
}
export const times = Array.from({ length: 12 }, (_, i) => {
  const end = (i + 1) * 10
  return (20 + Math.floor(end / 60)) + ':' + String(end % 60).padStart(2, '0')
})

export function readings(variant: Variant) {
  return feeds.map(({ name, values }) => ({
    name,
    values: times.map((_, i) => name === 'West' && i >= 6 ? westAfter[variant][i - 6] : values[i] ?? null),
  }))
}

type Value = number | null
const add = (values: Value[]) => values.reduce<number>((total, n) => total + (n ?? 0), 0)
const totalIfComplete = (values: Value[]) => values.includes(null) ? null : add(values)

function compare(rows: ReturnType<typeof readings>) {
  const first = add(rows.flatMap(row => row.values.slice(0, 6)))
  const second = add(rows.flatMap(row => row.values.slice(6)))
  return { first, second, change: first > 0 ? 100 * (second - first) / first : null }
}

export function analyse(rows: ReturnType<typeof readings>) {
  const comparable = rows.filter(row => !row.values.includes(null))
  const recorded = compare(rows)
  const matched = compare(comparable)
  const complete = comparable.length === rows.length
  const decision = !complete ? 'Check feed'
    : recorded.change === null ? 'Check baseline'
      : recorded.change <= -declineThreshold ? 'Investigate' : 'No alert'
  const zones = rows.map(({ name, values }) => ({
    name,
    first: totalIfComplete(values.slice(0, 6)),
    second: totalIfComplete(values.slice(6)),
  }))
  const received = rows.flatMap(row => row.values).filter(n => n !== null).length
  return { recorded, matched, zones, decision, received, comparableCount: comparable.length }
}
