'use client'

import { useId, useState, type CSSProperties } from 'react'
import { InvoiceIllustration, PeopleIllustration } from './MindsetIllustrations'
import { ReportWalkthrough, BookingWalkthrough } from './MindsetTactile'
import { NOTES } from '@/content/home'

function Caption({ captions, step, live = true }: { captions: readonly string[]; step: number; live?: boolean }) {
  // Reserve the tallest caption at the current measure without moving the controls.
  return (
    <div className="thought-caption">
      <span className="thought-body" aria-live={live ? 'polite' : 'off'} aria-atomic="true">{captions[step]}</span>
      {captions.map((text, index) => index !== step && <span key={index} aria-hidden="true">{text}</span>)}
    </div>
  )
}

function LearningCard() {
  const [step, setStep] = useState(0)
  return (
    <div className="thought-scene">
      <ReportWalkthrough step={step} onStep={setStep} />
      <Caption captions={NOTES.learning.captions} step={step} />
    </div>
  )
}

const milestones = ['Ask', 'Copy', 'Check', 'Fix'] as const

function AICard() {
  const [step, setStep] = useState(0)
  const caption = NOTES.ai.captions[step]
  const last = milestones.length - 1
  return (
    <div className="thought-scene">
      <InvoiceIllustration step={step} />
      <Caption captions={NOTES.ai.captions} step={step} live={false} />
      <div className="ai-scrubber" style={{ '--range-progress': `${100 * step / last}%` } as CSSProperties}>
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={step}
          onChange={event => setStep(event.currentTarget.valueAsNumber)}
          aria-label="Test the invoice total"
          aria-valuetext={`${step + 1} of ${milestones.length}: ${milestones[step]}. ${caption}`}
        />
        <div className="ai-milestones" aria-hidden="true">
          {milestones.map((label, index) => <span key={label} data-active={index === step}>{label}</span>)}
        </div>
      </div>
    </div>
  )
}

const choices = ['Listen', 'Ask', 'Compare', 'Agree'] as const

function PeopleCard() {
  const [step, setStep] = useState(0)
  return (
    <div className="thought-scene">
      <PeopleIllustration step={step} />
      <Caption captions={NOTES.people.captions} step={step} />
      <div className="conversation-choices" role="group" aria-label="Follow the conversation">
        {choices.map((choice, index) => (
          <button type="button" key={choice} aria-pressed={step === index} onClick={() => setStep(index)}>
            {choice}
          </button>
        ))}
      </div>
    </div>
  )
}

function ProofCard() {
  const [step, setStep] = useState(0)
  return (
    <div className="thought-scene">
      <BookingWalkthrough step={step} onStep={setStep} />
      <Caption captions={NOTES.build.captions} step={step} />
    </div>
  )
}

const entries = [
  { id: 'growth', name: 'Learn', title: NOTES.learning.title, Scene: LearningCard },
  { id: 'ai', name: 'AI', title: NOTES.ai.title, Scene: AICard },
  { id: 'people', name: 'People', title: NOTES.people.title, Scene: PeopleCard },
  { id: 'proof', name: 'Build', title: NOTES.build.title, Scene: ProofCard },
] as const

export default function MindsetExperiments() {
  const [selected, setSelected] = useState(0)
  const id = useId()
  return (
    <div className="mindset-labs">
      <div className="mindset-lab-selector" role="group" aria-label="Choose a note">
        {entries.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            aria-controls={`${id}-${entry.id}`}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {entry.name}
          </button>
        ))}
      </div>

      <div className="mindset-card-grid">
        {entries.map(({ id: key, title, Scene }, index) => (
          <article
            id={`${id}-${key}`}
            key={key}
            className="mindset-thought-card"
            aria-labelledby={`${id}-${key}-title`}
            data-tone={key}
            data-current={selected === index}
          >
            <h3 id={`${id}-${key}-title`}>{title}</h3>
            <Scene />
          </article>
        ))}
      </div>
    </div>
  )
}
