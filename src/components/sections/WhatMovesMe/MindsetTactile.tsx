'use client'

import { useRef, useState } from 'react'
import { PilotIllustration, NoteSheet } from './MindsetIllustrations'
import { NOTES } from '@/content/home'

type StepProps = { step: number; onStep: (step: number) => void }

export function ReportWalkthrough({ step, onStep }: StepProps) {
  const { actions, reports } = NOTES.learning
  const zone = useRef<HTMLSpanElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const last = reports.length - 1

  // Each quarter of the report selects its corresponding segment.
  function point(clientX: number) {
    const bounds = zone.current?.getBoundingClientRect()
    if (!bounds?.width) return
    const index = Math.floor((clientX - bounds.left) / bounds.width * reports.length)
    onStep(Math.max(0, Math.min(last, index)))
  }

  return (
    <>
      <button
        type="button"
        className="report-walkthrough"
        aria-description={`Step ${step + 1} of ${reports.length}. Tap or drag across the report, use the arrows, or press Enter to advance.`}
        data-exploring={dragging}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          start.current = { x: event.clientX, y: event.clientY }
        }}
        onPointerMove={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          // Leave vertical swipes to the browser. A tap selects on release.
          if (start.current) {
            const dx = Math.abs(event.clientX - start.current.x)
            const dy = Math.abs(event.clientY - start.current.y)
            if (dx < 5 || dy > dx) return
            start.current = null
            setDragging(true)
          }
          point(event.clientX)
        }}
        onPointerUp={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event.clientX)
        }}
        onLostPointerCapture={() => {
          start.current = null
          setDragging(false)
        }}
        onKeyDown={event => {
          switch (event.key) {
            case 'Home': onStep(0); break
            case 'End': onStep(last); break
            case 'ArrowLeft':
            case 'ArrowUp': onStep(Math.max(0, step - 1)); break
            case 'ArrowRight':
            case 'ArrowDown': onStep(Math.min(last, step + 1)); break
            default: return
          }
          event.preventDefault()
        }}
        onClick={event => { if (event.detail === 0) onStep((step + 1) % (last + 1)) }}
      >
        <span className="sr-only">Explore the report. </span>
        <span ref={zone} className="report-pointer-zone">
          <NoteSheet {...reports[step]} />
          <span className="report-track" aria-hidden="true">
            {reports.map(report => <span key={report.title} />)}
            <span className="report-position" style={{ transform: `translateX(${step * 100}%)` }} />
          </span>
        </span>
      </button>
      <button type="button" className="report-next" onClick={() => onStep((step + 1) % reports.length)}>
        {step === last ? 'Replay' : actions[step]}
      </button>
    </>
  )
}

export function PilotWalkthrough({ step, onStep }: StepProps) {
  const count = NOTES.build.captions.length
  const complete = step === count - 1
  return (
    <div className="flight-story" data-stage={step}>
      <div className="flight-story-action">
        <PilotIllustration step={step} />
      </div>
      <button
        type="button"
        className="launch-control"
        aria-label={(complete ? 'Replay pilot steps' : 'Next step in the pilot') + ', ' + (step + 1) + ' of ' + count}
        onClick={() => onStep((step + 1) % count)}
      >
        <span className="launch-key">{complete ? 'Replay' : 'Next step'}</span>
        <span aria-hidden="true" className="launch-count">{step + 1} / {count}</span>
      </button>
    </div>
  )
}
