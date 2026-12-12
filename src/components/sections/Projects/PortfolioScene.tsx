import Image from 'next/image'
import { useState } from 'react'
import { CalendarCheck, CalendarSync, Clock3, MailCheck } from 'lucide-react'
import { playSound } from '@/lib/sound'
import styles from './ProjectArtwork.module.css'

export const portfolioModes = [
  {
    view: 'desktop',
    label: 'Desktop',
    description: 'The desktop homepage pairs a short introduction with a portrait and a code sample.',
  },
  {
    view: 'mobile',
    label: 'Mobile',
    description: 'On mobile, the portrait sits beside the introduction, with links to projects and a CV below.',
  },
  {
    view: 'booking',
    label: 'Booking',
    description: 'A visitor picks 14:30. Change whether the time is still free at confirmation to see what the second calendar check does.',
  },
]

function BookingExample({ onInteract }: { onInteract?: () => void }) {
  const [taken, setTaken] = useState(false)
  const Outcome = taken ? CalendarSync : MailCheck
  return (
    <div className={styles.booking}>
      <div className={styles.bookingTitle}>
        <CalendarCheck aria-hidden="true" />
        <span>Booking example</span>
      </div>
      <div className={styles.slot}><Clock3 aria-hidden="true" />14:30 selected</div>
      <div className={styles.recheck}>
        <p>Check again at confirmation</p>
        <div className={styles.scenarios} role="group" aria-label="Availability at confirmation">
          {['Still free', 'Just taken'].map((label, index) => (
            <button type="button" key={label} aria-pressed={taken === !!index} onClick={() => {
              onInteract?.()
              if (taken !== !!index) playSound('select')
              setTaken(!!index)
            }}>{label}</button>
          ))}
        </div>
      </div>
      <div role="status" aria-atomic="true" className={styles.outcome} data-taken={taken}>
        <span key={String(taken)}><Outcome aria-hidden="true" />{taken ? 'Refresh available times' : 'Prepare a Meet invitation'}</span>
      </div>
    </div>
  )
}

interface Props { screenshot: string; mode: number; onInteract?: () => void }

export default function PortfolioScene({ screenshot, mode, onInteract }: Props) {
  const view = portfolioModes[mode].view
  return (
    <div className={styles.portfolio} data-device={view}>
      <div className={styles.browser} aria-hidden="true">
        <div className={styles.toolbar} />
        <Image
          src={screenshot}
          alt=""
          width={1265}
          height={791}
          sizes="(max-width: 440px) 83vw, (max-width: 767px) 368px, (max-width: 1280px) 39vw, 488px"
        />
      </div>
      <div className={styles.phone} aria-hidden="true">
        <Image
          src="/images/projects/portfolio-v2-mobile.png"
          alt=""
          width={375}
          height={750}
          sizes="(max-width: 440px) 30vw, (max-width: 767px) 132px, (max-width: 1280px) 14vw, 176px"
        />
      </div>
      {view === 'booking' && <BookingExample onInteract={onInteract} />}
    </div>
  )
}
