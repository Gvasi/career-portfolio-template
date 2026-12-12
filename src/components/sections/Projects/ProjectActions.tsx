'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Github } from '@/components/ui/brandIcons'
import type { ProjectLink } from './projectTypes'
import styles from './ProjectActions.module.css'

export function BuildInvitation({ onOpen, concept }: { onOpen: () => void; concept: boolean }) {
  return (
    <button type="button" className={styles.invitation} aria-haspopup="dialog" onClick={onOpen}>
      <span>{concept ? 'Explore the idea' : 'Explore the build'}</span><ArrowRight size={18} aria-hidden="true"/>
    </button>
  )
}

/** Native links keep the visible segment, focus target and destination together. */
export function ProjectDestinations({ links, title, onInteract }: { links: ProjectLink[]; title: string; onInteract?: () => void }) {
  const live = links.find(link => link.type === 'demo')
  const github = links.find(link => link.type === 'github')
  const destinations = [live, github].filter((link): link is ProjectLink => Boolean(link))
  if (!destinations.length) return null
  const labelFor = (link: ProjectLink) => link.label ?? (link.type === 'github' ? 'GitHub' : 'Live site')
  return (
    <div className={styles.destinations} data-project-destinations data-count={destinations.length} role="group" aria-label={title + ' destinations'}>
      {destinations.map(link => (
        <a
          key={link.type}
          className={styles.destination}
          data-destination={link.type}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title={labelFor(link) + ' (opens in a new tab)'}
          aria-label={labelFor(link) + ': ' + title + ' (opens in a new tab)'}
          onClick={onInteract}
        >
          <span className={styles.destinationIcon} aria-hidden="true">
            {link.type === 'github'
              ? <Github size={17}/>
              : <ArrowUpRight size={18}/>}
          </span>
          <span>{labelFor(link)}</span>
        </a>
      ))}
    </div>
  )
}
