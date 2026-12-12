import { useId } from 'react'
import { comparableActivity, feeds, lateFeed, reportedActivity } from './simulationModels'
import styles from './FeedScene.module.css'

// One observation at the end of each ten-minute interval. A missing interval
// has no point on the plot, so the trace ends where reporting stopped.
const x = (index: number) => 56 + (index + 1) * 36
const y = (value: number, split = false) => split ? 98 + (90 - value) * 2.45 : 98 + (240 - value) * 1.26
const line = (values: number[], split = false) =>
  values.map((value, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(value, split)).join(' ')
const percent = (change: number | null, digits: number) => {
  if (change === null) return '—'
  return (change < 0 ? '−' : '+') + Math.abs(change).toFixed(digits) + '%'
}
const end = lateFeed ? x(lateFeed.values.length - 1) : 488
const lastSeen = lateFeed?.values.at(-1)
const comparableLabel = 'Same 3 regions'
const zoneColors = ['#d4b8ff', '#74abff', '#62e4cd', '#ffc071']

export default function FeedScene({ phase, animate }: { phase: 0 | 1 | 2; animate: boolean }) {
  const gradient = useId()
  const split = phase === 1
  const compare = phase === 2
  const activity = compare ? comparableActivity : reportedActivity
  const trace = line(activity.reported)
  const metric = split ? lateFeed?.name : percent(activity.change, compare ? 1 : 0)
  return (
    <svg viewBox="-22 -18 544 324" className={styles.scene} data-animate={animate} data-phase={phase}>
      <defs>
        <linearGradient id={gradient} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".33" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
        </linearGradient>
      </defs>
      <text x="0" y="35" className={styles.metric}>{metric}</text>
      <text x="496" y={compare ? 10 : 27} textAnchor="end">
        {split ? 'Last feed at 21:00' : compare ? activity.first + ' → ' + activity.second + ' sessions' : 'Reported sessions'}
      </text>
      {compare && <text x="496" y="39" textAnchor="end" className={styles.context}>{comparableLabel}</text>}
      <path d="M-22 58H522" stroke="#424451" />
      <g className={styles.axis}>
        {(split ? [90, 45] : [240, 150]).map(n => (
          <g key={n}>
            <text x="0" y={y(n, split) + 7}>{n}</text>
            <path d={'M56 ' + y(n, split) + 'H488'} stroke="#494b57" strokeDasharray="4 5" />
          </g>
        ))}
        <path d="M56 238H488 M272 72V238" stroke="#676878" />
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={'M' + x(i - 1) + ' 238v' + (i % 6 === 0 ? 11 : 5)} stroke="#858694" strokeWidth="1.5" />
        ))}
        <text x="56" y="278">20:00</text>
        <text x="272" y="278" textAnchor="middle">21:00</text>
        <text x="488" y="278" textAnchor="end">22:00</text>
      </g>
      {split ? (
        <g>
          <g className={styles.draw}>
            {feeds.map((feed, i) => (
              <path key={feed.name} d={line(feed.values, true)} fill="none" strokeWidth={feed === lateFeed ? 4 : 3.2}
                stroke={zoneColors[i]} strokeLinejoin="round" />
            ))}
          </g>
          {lastSeen !== undefined && (
            <g className={styles.flag}>
              <circle cx={end} cy={y(lastSeen, true)} r="15" fill="currentColor" opacity=".16" />
              <circle cx={end} cy={y(lastSeen, true)} r="7" stroke="currentColor" fill="#191a22" strokeWidth="3" />
              <text x={end + 26} y={y(lastSeen, true) + 7} fill="currentColor">Missing data</text>
            </g>
          )}
        </g>
      ) : (
        <g key={phase}>
          {compare && (
            <g className={styles.reference}>
              <path d={line(reportedActivity.reported)} stroke="#c99768" strokeDasharray="6 7" strokeWidth="2.5" fill="none" />
              <text x="98" y="139" fill="#ffd7a3">−37% reported</text>
            </g>
          )}
          <g className={styles.draw}>
            <path d={trace + ' V238H' + x(0) + 'Z'} fill={'url(#' + gradient + ')'} />
            <path d={trace} stroke="currentColor" strokeWidth="4" fill="none" strokeLinejoin="round" />
            {activity.reported.map((value, i) => (
              <circle key={i} cx={x(i)} cy={y(value)} r={i === 11 ? 5 : 2.7} fill="currentColor" />
            ))}
          </g>
        </g>
      )}
    </svg>
  )
}
