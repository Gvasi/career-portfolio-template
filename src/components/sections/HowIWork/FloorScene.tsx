import { useId } from 'react'
import { planCover } from './simulationModels'
import styles from './FloorScene.module.css'

function Agent() {
  return (
    <g fill="currentColor">
      <path d="M-14 3C-14-4-9-7 0-7S14-4 14 3V7L9 8 7 3H-7L-9 8-14 7Z" />
      <circle cy="1" r="7" stroke="#103b35" strokeWidth="2.5" />
      <path d="M-9 2V-1A9 9 0 0 1 9-1V5L5 9" fill="none" stroke="currentColor" strokeWidth="2" />
    </g>
  )
}

function Desk() {
  return (
    <g stroke="currentColor" fill="none" strokeWidth="2" strokeLinejoin="round">
      <path
        d="M-39 14H-22Q-19 14-17 17H17Q19 14 22 14H39V48H-39Z"
        fill="currentColor"
        fillOpacity=".32"
        strokeWidth="2.5"
      />
      <path d="M-45 21V54H45V21" stroke="var(--line)" strokeWidth="3" />
      <path d="M-19 42V38H19V42ZM-5 38V34H5V38" fill="currentColor" />
      <rect x="-15" y="23" width="27" height="6" rx="1" />
      <rect x="19" y="21" width="5" height="8" rx="2.5" fill="currentColor" stroke="none" />
    </g>
  )
}

// Local origin is the agent position. Mirror the whole entrance for the right aisle.
function Arrival() {
  return (
    <g>
      <g fill="none" stroke="var(--line)" strokeWidth="2">
        <path d="M-123-56V-42H-116M-123 28V-3H-86" strokeWidth="3" />
        <path d="M-123-40A37 37 0 0 1-86-3" />
      </g>
      <g className={styles.route} fill="none" stroke="var(--muted)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M-86-18.2L-10-2" strokeDasharray="5 7" />
        <path d="M-16-9L-8-1.6-18 3" />
      </g>
      <g className={styles.vacancy}><Desk /></g>
      <g className={styles.walker}><Agent /></g>
    </g>
  )
}

export default function FloorScene({ phase, animate }: { phase: 0 | 1 | 2; animate: boolean }) {
  const grid = useId()
  const { peakCover, relief, breaksLater } = planCover(phase === 2)
  const covered = peakCover + (phase === 1 ? relief : 0)

  return (
    <svg
      className={styles.scene}
      viewBox="-22 -18 544 324"
      data-phase={phase}
      data-animate={animate}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={grid} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 22V0H22" stroke="#90d5bb" opacity=".085" fill="none" />
        </pattern>
      </defs>
      <rect x="-22" y="53" width="544" height="181" fill={'url(#' + grid + ')'} />
      <path d="M-22 53H522M-22 234H522" stroke="#7ea69a" strokeOpacity=".5" strokeWidth="1.4" />
      <text x="4" y="28">
        <tspan className={styles.figure}>{covered} of 7</tspan> desks
      </text>
      <text className={styles.outcome} x="496" y="28" textAnchor="end" fill="currentColor">
        <tspan className={styles.figure}>{phase === 0 ? relief : phase === 1 ? '+' + relief : '0'}</tspan>
        {phase === 0 ? ' empty' : ' extra hours'}
      </text>

      {[64, 188, 312, 436].map(x => (
        <g key={x} transform={`translate(${x} 121) rotate(180)`}>
          <Desk />
          <Agent />
        </g>
      ))}
      <g transform="translate(250 161)">
        <Desk />
        <Agent />
      </g>
      <g transform="translate(126 161)"><Arrival /></g>
      <g transform="translate(374 161) scale(-1 1)"><Arrival /></g>

      <g transform="translate(0 29)">
        <text x="0" y="249" fill="var(--muted)">Breaks</text>
        <g fill="none" strokeWidth="4" strokeLinecap="round">
          <path d="M104 226H307 M104 236H307" stroke="var(--line)" />
          <path d="M104 226H196 M104 236H196" stroke="currentColor" className={styles.coverage} />
        </g>
        <text x="150" y="264" textAnchor="middle">20:00</text>
        <text x="261" y="264" textAnchor="middle">21:00</text>
        <text x="498" y="247" textAnchor="end" fill="var(--muted)">
          {breaksLater ? 'Both moved' : phase === 0 ? '2 on break' : '2 relief staff'}
        </text>
      </g>
    </svg>
  )
}
