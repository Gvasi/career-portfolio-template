'use client'

import { useState } from 'react'
import type { ProjectCardData } from './projectTypes'
import { playSound } from '@/lib/sound'
import PortfolioScene, { portfolioModes } from './PortfolioScene'
import Image from 'next/image'
import SampleScene, { sampleModes } from './SampleScene'
import styles from './ProjectArtwork.module.css'

interface ArtworkProps {
  project: ProjectCardData
  active?: boolean
  onInteract?: () => void
}

export default function ProjectArtwork({ project, active = true, onInteract }: ArtworkProps) {
  const [mode, setMode] = useState(0)
  const modes = project.artwork.kind === 'site-preview' ? portfolioModes : sampleModes[project.id]
  return (
    <div className={styles.composition} data-art-project={project.id} data-active={active}>
      <div className={styles.scene} aria-hidden={project.artwork.kind !== 'site-preview'}>
        {project.artwork.kind === 'site-preview'
          ? <PortfolioScene screenshot={project.artwork.screenshot} mode={mode} onInteract={onInteract} />
          : modes ? <SampleScene id={project.id} mode={mode} active={active} />
          : <Image src={project.artwork.src} alt="" className={styles.object} fill sizes="(max-width:767px) 352px, 520px" />}
      </div>
      {modes && (
        <div className={styles.controls} role="group" aria-label={project.title + ' illustration'}>
          {modes.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={mode === index} onClick={() => {
              onInteract?.()
              if (index !== mode) playSound('select')
              setMode(index)
            }}>{label}</button>
          ))}
          <span className="sr-only" aria-live="polite">{modes[mode].description}</span>
        </div>
      )}
    </div>
  )
}
