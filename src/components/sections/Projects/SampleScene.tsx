import { useId } from 'react'
import { signupGroups, supportWeek } from '@/content/illustrations'
import styles from './SampleScene.module.css'

export { sampleModes } from '@/content/illustrations'

type SceneProps = { id: string; mode: number; active: boolean }
type DrawingProps = { prefix: string; mode: number }

function Heading({ research }: { research: boolean }) {
  return (
    <g>
      <g transform="translate(30 25)" stroke="#94f8d9" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" fill="none">
        {research ? (
          <>
            <path d="M12 24H8Q1 24 1 17V8Q1 1 8 1H25Q32 1 32 8V17Q32 24 25 24H20L12 31Z" fill="#144c5b" />
            <path d="M10 10H23M10 16H17" />
            <path d="M39 14V25Q39 30 34 30H33V37L24 30" opacity=".7" />
          </>
        ) : (
          <>
            <circle cx="14" cy="10" r="8" fill="#144c5b" />
            <path d="M1 34Q1 23 14 23T27 34ZM29 3A7 7 0 0 1 29 17M33 23Q40 25 40 34H34" />
          </>
        )}
      </g>
      <text x="84" y="55" className={styles.title}>{research ? 'New tickets' : 'Onboarding'}</text>
      <text x="510" y="54" textAnchor="end" fill="#b4e6de">Sample data</text>
      <path d="M30 81H510" stroke="#abdcd9" strokeOpacity=".3" strokeWidth="1.5" />
    </g>
  )
}

const dayX = (index: number) => 68 + index * 71
const countY = (count: number) => 318 - count * 8
const series = (metric: 'tickets' | 'failures') => supportWeek
  .map((day, i) => `${dayX(i)},${countY(day[metric])}`).join(' ')

// Keep the paper annotation in the quiet space above the first three days.
function TicketNote({ mode, prefix, x, y }: DrawingProps & { x: number; y: number }) {
  const leader = ['M305 147Q335 147', 'M242 174Q281 185', 'M242 155Q264 160'][mode]
  const outline = 'M9 0H50a7 7 0 0 0 14 0H239Q248 0 248 9V57Q248 66 239 66H64a7 7 0 0 0-14 0H9Q0 66 0 57V9Q0 0 9 0Z'
  return (
    <g className={styles.note} style={{ transformOrigin: `${x}px ${y}px` }}>
      <path d={`${leader} ${x} ${y}`} stroke="#ffda91" strokeWidth="3" fill="none" />
      <g transform={`translate(67 ${mode === 2 ? 99 : 115}) rotate(-3 124 33)`}>
        <path d={outline} fill="#001425" opacity=".42" transform="translate(2 8)" />
        <path d={outline} fill="#caa36c" transform="translate(0 3)" />
        <path d={outline} fill={`url(#${prefix}-paper)`} />
        <path d="M57 12V54" stroke="#b8996b" strokeWidth="2" strokeDasharray="4 4" />
        <g transform="translate(28 33)" fill="none" stroke="#10344a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {mode === 0 && <path d="M-14-12H14V8H-4L-11 15V8H-14ZM-7-5H7M-7 1H1" />}
          {mode === 1 && <path d="M0-15 14-8V8L0 15-14 8V-8ZM-14-8 0-1 14-8M0-1V15M-7-11.5 7-4.5V1" />}
          {mode === 2 && <path d="M-17 0H-12M-7 0 0-7 7 0 0 7ZM12 0H17" />}
        </g>
        <text x="152" y="42" textAnchor="middle" className={styles.ink}>
          {[`${supportWeek[4].tickets} tickets`, 'Login update', 'Failed logins'][mode]}
        </text>
      </g>
    </g>
  )
}

function Research({ prefix, mode }: DrawingProps) {
  const selected = mode === 0 ? 4 : 3
  const x = dayX(selected)
  const y = countY(mode === 2 ? supportWeek[selected].failures : supportWeek[selected].tickets)
  const tickets = series('tickets')
  return (
    <>
      <defs>
        <linearGradient id={`${prefix}-area`} x2="0" y2="1">
          <stop stopColor="#52f2c4" stopOpacity=".55" />
          <stop offset="1" stopColor="#33d2c8" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id={`${prefix}-paper`} x2=".35" y2="1">
          <stop stopColor="#fffdf1" />
          <stop offset="1" stopColor="#ffe2aa" />
        </linearGradient>
      </defs>
      <g textAnchor="end" fill="#b9d1da">
        {[24, 16, 8, 0].map(count => (
          <g key={count} transform={`translate(0 ${countY(count)})`}>
            <path d="M58 0H506" stroke="#aacfd7" strokeOpacity={count ? .24 : .54} strokeWidth="1.5" />
            <text x="44" y="8">{count}</text>
          </g>
        ))}
      </g>
      {supportWeek.map(({ day }, i) => (
        <g key={day} transform={`translate(${dayX(i)} 318)`}>
          <path d="M0-200V0" stroke="#a9cacf" strokeDasharray="2 6" strokeWidth="2" opacity=".24" />
          <path d="M0 0V8" stroke="#b9d1da" strokeWidth="2" />
          <text y="47" textAnchor="middle" fill={i === selected ? '#ffe4ae' : '#c9e2e8'}>{day}</text>
        </g>
      ))}
      <g strokeLinejoin="round" strokeLinecap="round">
        <polygon points={`68,318 ${tickets} 494,318`} fill={`url(#${prefix}-area)`} />
        <polyline points={tickets} fill="none" stroke="#52f2c4" strokeOpacity=".14" strokeWidth="15" />
        <path d={`M${x} ${y}V318`} stroke="#ffe0a2" strokeDasharray="5 6" strokeWidth="2.5" />
        <g className={mode === 0 ? styles.plot : undefined}>
          <polyline points={tickets} fill="none" stroke="#80ffdb" strokeWidth="6" />
          {supportWeek.map(({ day, tickets }, i) => (
            <circle key={day} cx={dayX(i)} cy={countY(tickets)} r="6" stroke="#97ffe2" strokeWidth="4" fill="#0a3846" />
          ))}
        </g>
        {mode === 2 && (
          <g className={styles.plot}>
            <polyline points={series('failures')} stroke="#ffce7e" strokeWidth="4" strokeDasharray="8 8" fill="none" />
            {supportWeek.map(({ day, failures }, i) => (
              <path key={day} transform={`translate(${dayX(i)} ${countY(failures)})`} d="M-7 0 0-7 7 0 0 7Z" stroke="#122d42" strokeWidth="2" fill="#ffda91" />
            ))}
          </g>
        )}
      </g>
      <TicketNote prefix={prefix} mode={mode} x={x} y={y} />
      <g transform={`translate(${x} ${y})`} className={styles.point}>
        <circle r="21" fill="#ffd385" opacity=".2" />
        <circle r="13" fill="#102d42" stroke="#ffe6aa" strokeWidth="3" />
        {mode === 2 ? <path d="M-8 0 0-8 8 0 0 8Z" fill="#ffda91" /> : <circle r="6" fill={mode ? '#ffda91' : '#80ffdb'} />}
      </g>
    </>
  )
}

// The portrait order is fixed so it's possible to follow one person through
// the comparison, even when the totals are close.
const portraits = [
  { skin: '#ffcb93', hair: '#382739', cut: 'bob', glasses: true },
  { skin: '#ba7150', hair: '#201f34', cut: 'curls', glasses: false },
  { skin: '#ffd4ac', hair: '#bf6033', cut: 'swept', glasses: false },
  { skin: '#da9260', hair: '#31273a', cut: 'bun', glasses: false },
  { skin: '#ffd7be', hair: '#58403d', cut: 'swept', glasses: true },
  { skin: '#da9260', hair: '#392438', cut: 'swept', glasses: false },
  { skin: '#ffcca0', hair: '#a94b2c', cut: 'bun', glasses: true },
  { skin: '#ad6548', hair: '#231e2f', cut: 'curls', glasses: true },
  { skin: '#ffdfb6', hair: '#9e533d', cut: 'bob', glasses: false },
  { skin: '#e6a06d', hair: '#282536', cut: 'bob', glasses: true },
]

function Portrait({ index, prefix }: { index: number; prefix: string }) {
  const { skin, hair, cut, glasses } = portraits[index]
  return (
    <g>
      <circle cy="5" r="39" fill="#031e30" opacity=".55" />
      <circle r="39" fill={`url(#${prefix}-rim)`} />
      <g clipPath={`url(#${prefix}-portrait)`}>
        <circle r="36" fill="#206272" />
        <path d="M-36 19Q-20-26 35-27V36H-36Z" fill="#328886" />
        <g fill={hair}>
          {cut === 'bob' && <path d="M-20-6Q-20-29 0-29T20-6L23 14Q0 23-23 14Z" />}
          {cut === 'bun' && <circle cy="-26" r="12" />}
          <circle cy="-8" r="19" />
        </g>
        <path d="M-29 37Q-26 13 0 13T29 37Z" fill={index % 2 ? '#f0d7a1' : '#8be7d2'} />
        <path d="M-13 15Q0 29 13 15L6 27 0 23-6 27Z" fill="#fffbeb" />
        <path d="M-6 7V16Q0 24 6 16V7" fill={skin} />
        <path d="M-6 11V16Q3 18 6 12" fill="#74352e" opacity=".4" />
        <path d="M-16-5Q-23-8-20 1Q-19 4-15 4Q-12 15 0 15T15 4Q19 4 20 1Q23-8 16-5V-9Q16-22 0-22T-16-9Z" fill={skin} />
        <g fill={hair}>
          {cut === 'curls' ? (
            <path d="M-17-5Q-27-13-20-19Q-22-27-12-27Q-7-34 0-29Q10-34 13-27Q22-27 21-18Q26-11 16-5L13-15Q7-10 2-15Q-5-9-12-15Z" />
          ) : (
            <path d={cut === 'swept' ? 'M-17-5Q-21-26 1-27Q24-32 16-8L10-16Q4-8-17-5Z' : 'M-17-4Q-21-25 0-25T17-4Q13-15 4-17Q-1-11-14-11Z'} />
          )}
        </g>
        <circle cx="-7" cy="-2" r="1.9" fill="#281e2a" />
        <circle cx="7" cy="-2" r="1.9" fill="#281e2a" />
        <g stroke="#3b2933" fill="none" strokeWidth="2" strokeLinecap="round">
          {glasses && <path d="M-14-5Q-8-7-2-5Q-1 4-8 4T-14-5ZM2-5Q8-7 14-5Q15 4 8 4T2-5ZM-2-3H2" />}
          <path d="M-4 7Q0 10 4 7" />
        </g>
        <circle r="36" fill={`url(#${prefix}-shade)`} />
      </g>
    </g>
  )
}

function Cohorts({ prefix, mode }: DrawingProps) {
  return (
    <>
      <defs>
        <clipPath id={`${prefix}-portrait`}><circle r="36" /></clipPath>
        <linearGradient id={`${prefix}-rim`} x2=".5" y2="1">
          <stop stopColor="#ecfff1" /><stop offset="1" stopColor="#63cab7" />
        </linearGradient>
        <linearGradient id={`${prefix}-shade`} x2="1" y2=".6">
          <stop stopColor="#ffedbc" stopOpacity=".23" />
          <stop offset=".48" stopColor="#ffedbc" stopOpacity="0" />
          <stop offset="1" stopColor="#05162e" stopOpacity=".28" />
        </linearGradient>
      </defs>
      {signupGroups.map(({ label, returns }, row) => {
        const relevant = returns.map(returned => mode === 0 || (mode === 1 ? returned : !returned))
        const count = relevant.filter(Boolean).length
        return (
          <g key={label} transform={`translate(0 ${119 + row * 149})`}>
            <text x="30" fill="#fff9e9" fontSize="27" fontWeight="600">{label}</text>
            <path d="M145-8H342" stroke="#8ebfca" strokeOpacity=".5" strokeWidth="2" strokeDasharray="2 6" />
            <text x="510" textAnchor="end" fill={mode === 2 ? '#ffe2ab' : '#92f7d9'}>
              {count} {['signups', 'returned', 'to check'][mode]}
            </text>
            {relevant.map((highlight, i) => (
              <g key={i} transform={`translate(${70 + i * 100} 64)`}>
                <g
                  className={highlight && mode === 0 ? styles.arrival : undefined}
                  style={{ animationDelay: `${i * 60 + row * 80}ms` }}
                  opacity={highlight ? 1 : .32}
                >
                  <Portrait index={row * returns.length + i} prefix={prefix} />
                </g>
                {highlight && mode > 0 && (
                  <g transform="translate(27 24)">
                    <g className={styles.badge} style={{ animationDelay: `${i * 60 + row * 80}ms` }}>
                      {mode === 1 ? (
                        <>
                          <circle r="16" stroke="#103449" strokeWidth="3" fill="#88ffd3" />
                          <path d="M-7 0-2 5 7-5" fill="none" stroke="#0a3b42" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                        </>
                      ) : (
                        <g transform="rotate(-9)" stroke="#173245" strokeWidth="3" strokeLinejoin="round">
                          <rect x="-18" y="-13" width="36" height="26" rx="4" fill="#ffd387" />
                          <path d="M-17-10 0 3 17-10" fill="#fff2ca" />
                        </g>
                      )}
                    </g>
                  </g>
                )}
              </g>
            ))}
          </g>
        )
      })}
    </>
  )
}

export default function SampleScene({ id, mode, active }: SceneProps) {
  const prefix = useId()
  const research = id === 'research-dashboard'
  if (!research && id !== 'retention-signals') return null

  return (
    <svg viewBox="0 0 540 405" className={styles.scene} data-active={active} aria-hidden="true" focusable="false">
      <Heading research={research} />
      <g key={`${id}-${mode}`}>
        {research ? <Research prefix={prefix} mode={mode} /> : <Cohorts prefix={prefix} mode={mode} />}
      </g>
    </svg>
  )
}
