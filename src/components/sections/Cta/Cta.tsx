import { ArrowUpRight, CalendarDays } from 'lucide-react'
import Link from '@/components/layout/IntentLink'
import { invitation } from '@/content/home'
import styles from './Cta.module.css'

export default function Cta() {
  return (
    <section id="contact" className={styles.root} aria-labelledby="invitation-title">
      <div className={`v2-container ${styles.spread}`}>
        <div className={styles.intro}>
          <h2 id="invitation-title">{invitation.title}</h2>
          <p>{invitation.intro}</p>
          <Link id="ctaButton" href="/contact" className={styles.book}>
            <CalendarDays size={18} aria-hidden="true" /> {invitation.button}
          </Link>
        </div>
        <nav className={styles.messages} aria-label="Send a message">
          {invitation.links.map(({ intent, label, detail }) => (
            <Link key={intent} href={`/contact?intent=${intent}`}>
              <span>
                <strong>{label}</strong>
                <span>{detail}</span>
              </span>
              <ArrowUpRight size={22} strokeWidth={1.7} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
