'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Info } from 'lucide-react'
import { CONTACT_TOPICS } from '@/content/contact'

/** Keep the choices usable while someone reads the explanation. */
export default function TopicHelp({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const details = useRef<HTMLSpanElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    // Close after the click lands so collapsing the help never moves its target.
    const outside = (event: Event) => {
      if (!(event.target instanceof Node)) return
      if (!trigger.current?.contains(event.target) && !details.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('click', outside, true)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('click', outside, true)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <fieldset className="contact-topics">
      <legend className="contact-topic-legend text-sm font-medium text-slate-600">
        <span>What’s on your mind? <span className="font-normal">(optional)</span></span>
        <span className="contact-topic-help">
          <button type="button" ref={trigger} aria-label="About the conversation topics" aria-expanded={open}
            aria-controls={id} aria-describedby={open ? id : undefined} onClick={() => setOpen(value => !value)}>
            <Info size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </span>
      </legend>
      <div className="grid grid-cols-3 gap-2">{children}</div>
      <span className="contact-topic-guide" ref={details} id={id} hidden={!open}>
        {CONTACT_TOPICS.map(item => (
          <span className="contact-topic-explanation" key={item.id}>
            <strong>{item.label}</strong><span>{item.description}</span>
          </span>
        ))}
      </span>
    </fieldset>
  )
}
