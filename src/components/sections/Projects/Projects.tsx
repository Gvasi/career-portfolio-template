'use client'

import { playSound } from '@/lib/sound'
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Pause, Play } from 'lucide-react'
import dynamic from 'next/dynamic'
import ProjectArtwork from './ProjectArtwork'
import Link from '@/components/layout/IntentLink'
import ProjectReelEntry, { previewName } from './ProjectReelEntry'
import { useProjectReel } from './useProjectReel'
import { BuildInvitation, ProjectDestinations } from './ProjectActions'
import { projects as PROJECTS } from '@/content/projects'
import type { ProjectCardData } from './projectTypes'
import styles from './Projects.module.css'
import InteractiveDialog from '@/components/ui/InteractiveDialog'
import { useMediaQuery, useMotionActivity } from '@/hooks/useMotionActivity'
import { useCollectionGesture } from '@/hooks/useCollectionGesture'
import { trackEvent } from '@/lib/analytics/client'

const ProjectViewer = dynamic(() => import('./ProjectViewer'), {
  loading: () => <div className="p-8" role="status"><h2 id="project-dialog-title" className="text-xl font-semibold">Opening project…</h2></div>,
})

const AUTOPLAY_INTERVAL_MS = 12_000
const wrap = (index: number, count: number) => ((index % count) + count) % count
const pad = (value: number) => String(value).padStart(2, '0')

/**
 * The Projects section: featured stage, index menu, reel and project dialog.
 * Owns the selected project, the pause/hover/focus state that gates autoplay,
 * and hands the reel's cursor and animation to useProjectReel.
 */
export default function Projects({ items = PROJECTS }: { items?: ProjectCardData[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  // Choosing a project holds it for this visit. Explicitly pausing lasts across visits.
  const [paused, setPaused] = useState(false)
  const [autoplayEnabled, setAutoplayEnabled] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [indexOpen, setIndexOpen] = useState(false)
  const reelRef = useRef<HTMLDivElement | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)
  const activityRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const measureRef = useRef<HTMLDivElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const indexButton = useRef<HTMLButtonElement | null>(null)
  const { active, reduced } = useMotionActivity(activityRef)
  const mobile = useMediaQuery('(max-width:767px)')
  const { cursor, setCursor, moving, progress, rowHeight, nudge: nudgeReel, ordinals } = useProjectReel({ items, reduced, mobile, measureRef })
  const previewIndex = items.length ? wrap(cursor, items.length) : 0
  const preview = items[previewIndex]
  const canRotate = !mobile && !reduced && items.length > 1
  const rotationPaused = paused || !autoplayEnabled
  const rotating = canRotate && active && !rotationPaused && !hovered && !focused && !selected && !indexOpen && !moving

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => setCursor(value => value + 1), AUTOPLAY_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [rotating, setCursor])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    // A selection belongs to this visit. Restart on return, not while offscreen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return
      setPaused(false)
      setHovered(false)
      setFocused(false)
      setIndexOpen(false)
    }, { threshold: 0 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!indexOpen) return
    const outside = (event: globalThis.PointerEvent) => { if (!menuRef.current?.contains(event.target as Node)) setIndexOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [indexOpen])

  const choose = (next: number) => {
    if (moving && !mobile) return
    setPaused(true)
    if (next !== cursor) playSound('select')
    setCursor(next)
  }
  const nudge = (direction: number) => {
    setPaused(true)
    nudgeReel(direction)
  }
  useCollectionGesture(reelRef, nudge, { wheel: true, drag: mobile, onStart: () => setPaused(true), disabled: items.length < 2 })
  useCollectionGesture(stageRef, direction => choose(cursor + direction), { drag: mobile, onStart: () => setPaused(true), disabled: !mobile || items.length < 2 })

  const chooseIndex = (index: number, fromMenu = true) => {
    let distance = index - previewIndex
    if (distance > items.length / 2) distance -= items.length
    if (distance < -items.length / 2) distance += items.length
    choose(cursor + distance)
    setIndexOpen(false)
    if (fromMenu) indexButton.current?.focus()
  }
  const onReelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (items.length < 2) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nudge(1)
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nudge(-1)
    else return
    event.preventDefault()
    reelRef.current?.focus({ preventScroll: true })
  }
  // Hover and focus each pause autoplay on their own; a mouse leaving must not cancel a keyboard focus.
  const pauseOnMouse = (event: PointerEvent<HTMLDivElement>) => { if (event.pointerType === 'mouse') setHovered(true) }
  const resumeOnLeave = () => setHovered(false)
  const pauseOnFocus = (event: FocusEvent<HTMLDivElement>) => setFocused(event.target.matches(':focus-visible'))
  const resumeOnBlur = (event: FocusEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }

  const projectIndex = items.findIndex(project => project.id === selected)
  const project = items[projectIndex]
  const navigate = (direction: number) => {
    playSound('select')
    setCursor(value => value + direction)
    setSelected(items[wrap(projectIndex + direction, items.length)].id)
  }
  const openProject = () => {
    playSound('open')
    setPaused(true)
    setSelected(preview.id)
    void trackEvent('project_opened', { project_id: preview.id, cta_source: 'project_section' })
  }

  if (!preview) return null

  return (
    <section ref={sectionRef} id="projects" className={styles.showcase} aria-labelledby="projects-heading">
      <h2 id="projects-heading" className={styles.sectionHeading}>Selected projects</h2>
      <div ref={activityRef} className={styles.catalogue}>
        <div className={styles.index} onPointerEnter={pauseOnMouse} onPointerLeave={resumeOnLeave} onFocusCapture={pauseOnFocus} onBlurCapture={resumeOnBlur}>
          <div className={styles.indexHeading}>
            {items.length > 3 ? (
              <div
                ref={menuRef}
                className={styles.indexMenu}
                onBlur={event => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setIndexOpen(false)
                }}
                onKeyDown={event => {
                  if (event.key !== 'Escape' || !indexOpen) return
                  event.stopPropagation()
                  setIndexOpen(false)
                  indexButton.current?.focus()
                }}
              >
                <button
                  ref={indexButton}
                  type="button"
                  className={styles.indexToggle}
                  aria-expanded={indexOpen}
                  aria-controls={indexOpen ? 'project-index' : undefined}
                  onClick={() => setIndexOpen(!indexOpen)}
                >
                  All projects <span>{pad(items.length)}</span><ChevronDown size={15} aria-hidden="true"/>
                </button>
                {indexOpen && (
                  <div id="project-index" role="group" className={styles.allProjects} aria-label="All projects">
                    {items.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        data-project-card={item.id}
                        aria-label={'Choose from index: ' + item.title}
                        aria-pressed={preview.id === item.id}
                        disabled={moving}
                        onClick={() => chooseIndex(index)}
                      >
                        <span className={styles.choiceNumber}>{pad(index + 1)}</span>
                        <span>{item.title}</span>
                        <span className={styles.status} data-status={item.status}>{item.statusLabel}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <span className={styles.position}>Project {pad(previewIndex + 1)} of {pad(items.length)}</span>
            )}
            {canRotate && (
              <button
                type="button"
                className={styles.rotationToggle}
                aria-label={rotationPaused ? 'Resume project rotation' : 'Pause project rotation'}
                title={rotationPaused ? 'Resume project rotation' : 'Pause project rotation'}
                onClick={() => {
                  setAutoplayEnabled(rotationPaused)
                  setPaused(false)
                }}
              >
                {rotationPaused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}
              </button>
            )}
          </div>
          <div className={styles.reelHousing}>
            <div
              ref={reelRef}
              className={styles.reelWindow}
              data-project-reel
              data-rotating={rotating}
              data-moving={moving}
              role="group"
              aria-roledescription="carousel"
              aria-label="Project reel"
              tabIndex={0}
              onKeyDown={onReelKeyDown}
              style={{ '--reel-row-height': rowHeight + 'px' } as CSSProperties}
            >
              {/* Every face is laid out once, hidden, so the row height fits the tallest title. */}
              <div ref={measureRef} className={styles.reelMeasure} aria-hidden="true" inert>
                {items.map(item => (
                  <div key={item.id} className={styles.reelFace}>
                    <div className={styles.thumbnail}/>
                    <div className={styles.copy}><span className={styles.title}>{item.title}</span><span className={styles.status}>{item.statusLabel}</span></div>
                  </div>
                ))}
              </div>
              <div className={styles.mobileChoices}>
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={'Select project: ' + item.title}
                    aria-pressed={previewIndex === index}
                    onClick={() => chooseIndex(index, false)}
                  >
                    {previewName(item)}
                    {previewIndex === index && (
                      <motion.span
                        aria-hidden="true"
                        layoutId="mobile-project-indicator"
                        transition={{ duration: reduced ? 0 : .24, ease: [.23, 1, .32, 1] }}
                      />
                    )}
                  </button>
                ))}
              </div>
              {!mobile && ordinals.map(ordinal => {
                const item = items[wrap(ordinal, items.length)]
                return (
                  <ProjectReelEntry
                    key={ordinal}
                    item={item}
                    ordinal={ordinal}
                    cursor={cursor}
                    moving={moving}
                    progress={progress}
                    height={rowHeight}
                    reduced={reduced}
                    onSelect={() => choose(ordinal)}
                  />
                )
              })}
            </div>
          </div>
        </div>
        <div
          ref={stageRef}
          className={styles.stage}
          data-project-stage
          data-active={preview.id}
          data-cover={preview.id}
          onPointerEnter={pauseOnMouse}
          onPointerLeave={resumeOnLeave}
          onFocusCapture={pauseOnFocus}
          onBlurCapture={resumeOnBlur}
        >
          <div className={styles.featureCopy}>
            <span className="sr-only" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
              {preview.title}, project {previewIndex + 1} of {items.length}
            </span>
            {/* Overlap the summaries so the controls stay still when the question changes. */}
            <div className={styles.featureText}>
              {items.map(item => (
                <div
                  key={item.id}
                  data-project-copy
                  data-active={item.id === preview.id}
                  aria-hidden={item.id !== preview.id}
                  inert={item.id !== preview.id}
                >
                  <div className={styles.identity}>
                    <h3 className={styles.stageTitle}>
                      <Link href={`/projects/${item.id}`}>{item.title}<ArrowUpRight size={19} aria-hidden="true"/></Link>
                    </h3>
                    <span className={styles.status} data-status={item.status}>{item.statusLabel}</span>
                  </div>
                  <p className={styles.question}>{item.story.intro}</p>
                  <p className={styles.stageSummary}>{item.story.summary}</p>
                </div>
              ))}
            </div>
            <BuildInvitation onOpen={openProject} concept={preview.status === 'concept'}/>
            <div className={styles.destinationStack}>
              {items.map(item => (
                <div key={item.id} aria-hidden={item.id !== preview.id} inert={item.id !== preview.id}>
                  <ProjectDestinations links={item.links} title={item.title} onInteract={() => setPaused(true)}/>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.stageArt}>
            <div key={preview.id} className={styles.art} data-cover={preview.id}>
              <ProjectArtwork project={preview} active={active} onInteract={() => setPaused(true)} />
            </div>
          </div>
        </div>
      </div>
      {project && (
        <InteractiveDialog open onClose={() => setSelected(null)} labelledBy="project-dialog-title" className="project-dialog">
          <ProjectViewer key={project.id} project={project}/>
          <div className={styles.modalNavigation}>
            <button type="button" onClick={() => navigate(-1)} aria-label="Previous project"><ArrowLeft size={18}/><span>Previous</span></button>
            <Link href={`/projects/${project.id}`}>Full story</Link>
            <Link href="/contact">Book a call</Link>
            <button type="button" onClick={() => navigate(1)} aria-label="Next project"><span>Next project</span><ArrowRight size={18}/></button>
          </div>
        </InteractiveDialog>
      )}
    </section>
  )
}
