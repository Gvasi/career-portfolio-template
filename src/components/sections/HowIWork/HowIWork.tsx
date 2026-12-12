'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import Link from '@/components/layout/IntentLink'
import { ArrowUpRight, ChartNoAxesCombined, MessagesSquare, Pause, Play, RotateCcw, UsersRound } from 'lucide-react'
import { useMotionActivity } from '@/hooks/useMotionActivity'
import { horizontalTabTarget } from '@/lib/horizontalTabTarget'
import { playSound } from '@/lib/sound'
import { HOW_I_WORK } from '@/content/home'
import FeedScene from './FeedScene'
import FloorScene from './FloorScene'
import TriageScene from './TriageScene'
import styles from './HowIWorkCopy.module.css'

const examples = [
  { data: HOW_I_WORK.support, Icon: MessagesSquare, Figure: TriageScene, dwell: [1500, 1700] },
  { data: HOW_I_WORK.floor, Icon: UsersRound, Figure: FloorScene, dwell: [1450, 1950] },
  { data: HOW_I_WORK.feeds, Icon: ChartNoAxesCombined, Figure: FeedScene, dwell: [1650, 2650] },
]
type Phase = 0 | 1 | 2

function Simulation({ selected, labelledBy, panelId }: { selected: number; labelledBy: string; panelId: string }) {
  const { data, Figure, dwell } = examples[selected]
  const scene = useRef<HTMLDivElement>(null)
  const { active, reduced } = useMotionActivity(scene, { amount: .55 })
  const [step, setStep] = useState<Phase>(0)
  const [automatic, setAutomatic] = useState(true)
  // Reduced motion opens on the outcome. Every step remains available manually.
  const phase = reduced && automatic ? 2 : step
  const playing = automatic && phase < 2 && !reduced

  useEffect(() => {
    if (!active || !playing || phase === 2) return
    const timer = window.setTimeout(() => setStep(phase === 0 ? 1 : 2), dwell[phase])
    return () => window.clearTimeout(timer)
  }, [active, phase, playing, dwell])

  const toggle = () => {
    playSound('select')
    if (phase === 2) setStep(0)
    setAutomatic(!playing)
  }
  const action = phase === 2 ? 'Replay' : playing ? 'Pause' : 'Play'
  const Control = phase === 2 ? RotateCcw : playing ? Pause : Play
  return (
    <div className={styles.panel} id={panelId} role="tabpanel" aria-labelledby={labelledBy} data-phase={phase}>
      <div className={styles.story}>
        <div className={styles.copy}>
          <h2>{data.title}</h2>
          <p>{data.body}</p>
        </div>
        <div className={styles.controls}>
          {!reduced && (
            <button type="button" className={styles.play} onClick={toggle} aria-label={action + ' simulation'} title={action}>
              <Control size={17} aria-hidden="true" />
            </button>
          )}
          <div className={styles.steps} role="group" aria-label="Simulation steps">
            {data.steps.map((name, i) => (
              <button type="button" key={name} aria-pressed={i === phase}
                onClick={() => {
                  playSound('select')
                  setAutomatic(false)
                  setStep(i as Phase)
                }}>
                {name}
              </button>
            ))}
          </div>
          <span className="sr-only" aria-live={automatic && !reduced ? 'off' : 'polite'} aria-atomic="true">{data.descriptions[phase]}</span>
        </div>
      </div>
      <div ref={scene} className={styles.visual} aria-hidden="true">
        <Figure phase={phase} animate={active} />
      </div>
    </div>
  )
}

export default function HowIWork() {
  const id = useId()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [selected, setSelected] = useState(0)
  const choose = (index: number) => {
    if (index !== selected) playSound('select')
    setSelected(index)
  }
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = horizontalTabTarget(event.key, index, examples.length)
    if (next === null) return
    event.preventDefault()
    choose(next)
    tabs.current[next]?.focus()
  }

  return (
    <section id="how-i-work" aria-label="How I approach business decisions" className={styles.work}>
      <div className="v2-container">
        <div className={styles.header}>
          <div className={styles.tabs} role="tablist" aria-label="Business simulations">
            {examples.map(({ data, Icon }, i) => (
              <button
                key={data.tab}
                type="button"
                role="tab"
                ref={node => { tabs.current[i] = node }}
                id={id + '-tab-' + i}
                aria-selected={i === selected}
                aria-controls={id + '-panel'}
                tabIndex={i === selected ? 0 : -1}
                onClick={() => choose(i)}
                onKeyDown={event => onKey(event, i)}
              >
                <Icon size={18} aria-hidden="true" />{data.tab}
              </button>
            ))}
          </div>
          <div className={styles.context}>
            <span>Simulations with fictional data</span>
            <Link href="/case-studies/data-alerts">BI case study <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
        <Simulation key={selected} selected={selected} panelId={id + '-panel'} labelledBy={id + '-tab-' + selected} />
      </div>
    </section>
  )
}
