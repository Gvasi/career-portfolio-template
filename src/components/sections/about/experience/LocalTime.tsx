import { useEffect, useState } from 'react'

import { site } from '@/config/site'

const localClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: site.location.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export default function LocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    let timer: number
    const refresh = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      const now = new Date()
      setTime(localClock.format(now))
      timer = window.setTimeout(refresh, 60_000 - (now.getTime() % 60_000))
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const [hour, minute] = time.split(':').map(Number)
  return (
    <figcaption className="ae-local">
      <span>{site.location.label}</span>
      <span aria-hidden="true" className="ae-local-rule" />
      {time && <>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="12" cy="12" r="10.6" />
          {[0, 90, 180, 270].map(angle => <path key={angle} d="M12 2v1.8" transform={'rotate(' + angle + ' 12 12)'} />)}
          <path d="M12 12V6.8" strokeLinecap="round" strokeWidth="2" transform={'rotate(' + (hour * 30 + minute / 2) + ' 12 12)'} />
          <path d="M12 12V4.5" strokeLinecap="round" strokeWidth="1.25" transform={'rotate(' + minute * 6 + ' 12 12)'} />
        </svg>
        <span className="sr-only">Local time</span><time dateTime={time}>{time}</time>
      </>}
    </figcaption>
  )
}
