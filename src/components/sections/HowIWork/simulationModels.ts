// Invented venue data. Each reading covers ten minutes ending at the timestamp.
// Missing readings are not zeroes. They cannot establish a change in activity.
export const feeds = [
  { name: 'North', values: [50, 52, 49, 51, 50, 48, 51, 50, 52, 49, 51, 50] },
  { name: 'East', values: [45, 44, 46, 45, 47, 45, 44, 46, 45, 46, 44, 45] },
  { name: 'South', values: [55, 56, 54, 55, 53, 56, 55, 54, 56, 55, 54, 55] },
  { name: 'West', values: [90, 88, 91, 90, 89, 91] },
]

const intervalsPerHour = 6
const intervals = intervalsPerHour * 2
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
export function compareActivity(sources: typeof feeds) {
  const reported = Array.from({ length: intervals }, (_, i) =>
    sum(sources.flatMap(source => source.values.slice(i, i + 1))))
  const first = sum(reported.slice(0, intervalsPerHour))
  const second = sum(reported.slice(intervalsPerHour))
  return { reported, first, second, change: first > 0 ? (second / first - 1) * 100 : null }
}

export const reportedActivity = compareActivity(feeds)
export const comparableActivity = compareActivity(feeds.filter(feed => feed.values.length === intervals))
export const lateFeed = feeds.find(feed => (intervals - feed.values.length) * 10 > 20)

// The two one-hour breaks must be kept. Only test moving them if explicitly
// permitted, and never move the shortfall into an adjacent hour.
export function planCover(movable: boolean, laterDemand = 5) {
  const scheduled = 7
  const requiredAtPeak = 7
  const breaks = 2
  const moved = movable ? Math.min(breaks, Math.max(0, scheduled - laterDemand)) : 0
  const peakCover = scheduled - (breaks - moved)
  const relief = Math.max(0, requiredAtPeak - peakCover)
  return { breaksAtPeak: breaks - moved, breaksLater: moved, relief, peakCover, laterCover: scheduled - moved }
}
