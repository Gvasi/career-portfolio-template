'use client'

import { useId, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { playSound } from '@/lib/sound'
import type { ProjectStory } from './projectTypes'
import styles from './ProjectMap.module.css'

export default function ProjectMap({ story }: { story: ProjectStory }) {
  const [selected, setSelected] = useState(0)
  const uid = useId()
  const { label, parts } = story.map

  function select(index: number) {
    if (index === selected) return
    playSound('select')
    setSelected(index)
  }

  return (
    <div className={styles.map}>
      <div className={styles.mapScene}>
        <p id={`${uid}-label`} className={styles.sceneLabel}>{label}</p>
        <div className={styles.nodes} role="group" aria-labelledby={`${uid}-label`}>
          {parts.map((part, i) => (
            <button
              type="button"
              key={part.label}
              className={styles.node}
              aria-pressed={selected === i}
              aria-controls={`${uid}-detail`}
              aria-label={`Explore ${part.label}`}
              onClick={() => select(i)}
            >
              <span className={styles.number} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span>{part.label}</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true"/>
            </button>
          ))}
        </div>
      </div>
      <div id={`${uid}-detail`} className={styles.detail} aria-live="polite" aria-atomic="true">
        {parts.map((part, i) => (
          <div key={part.label} className={styles.detailPane} aria-hidden={selected !== i} inert={selected !== i}>
            <h4>{part.title}</h4>
            <p>{part.detail}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
