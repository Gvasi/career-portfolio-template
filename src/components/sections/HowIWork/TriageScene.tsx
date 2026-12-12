import { Headphones, LogIn, ReceiptText } from 'lucide-react'
import styles from './TriageScene.module.css'

// Invented ticket IDs and pre-labelled issues. There is no live model or user data.
const login = {
  name: 'Login issues',
  tag: 'Login',
  Icon: LogIn,
  tickets: [24, 37, 56, 83].flatMap(id => Array<number>(9).fill(id)),
}
const refunds = {
  name: 'Delayed refunds',
  tag: 'Refund',
  Icon: ReceiptText,
  tickets: [71, 19, 32, 48, 62, 16, 94, 58, 23, 45, 80, 51],
}
const samples = [
  { issue: login, id: 24, message: 'I can’t log in.' },
  { issue: refunds, id: 71, message: 'Still no refund.' },
  { issue: login, id: 24, message: 'Locked out again.' },
]
const issues = [login, refunds].map(issue => ({
  ...issue,
  customers: [...new Set(issue.tickets)],
}))
const headings = ['Support inbox', 'Tickets by issue', 'People affected']
const ticketsCount = login.tickets.length + refunds.tickets.length

export default function TriageScene({ phase, animate }: { phase: 0 | 1 | 2; animate: boolean }) {
  const people = phase === 2
  const metric = people ? 'customers' : 'tickets'
  const max = Math.max(...issues.map(issue => issue[metric].length))
  const step = 500 / max
  return (
    <div className={styles.scene} data-animate={animate} data-people={people}>
      <div className={styles.heading}>
        <Headphones /><span>{headings[phase]}</span>
        <span>{ticketsCount} tickets</span>
      </div>
      {phase === 0 ? (
        <div className={styles.inbox}>
          {samples.map(({ issue, id, message }) => (
            <div className={styles.message} key={message} data-tag={issue.tag}>
              <span className={styles.id}>#{id}</span>
              <span className={styles.text}>{message}</span>
              <span className={styles.leader} />
              <span className={styles.tag}>{issue.tag}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.ranking}>
          {issues.map(({ name, tag, Icon, tickets, customers, [metric]: values }) => (
            <div className={styles.issue} key={name} data-tag={tag} data-first={values.length === max}>
              <div className={styles.label}>
                <Icon />
                <span className={styles.text}>{name}</span>
                {people && <span className={styles.source}>{tickets.length} tickets <span>→</span></span>}
                <strong>{values.length}</strong>
              </div>
              <svg className={styles.marks} viewBox="0 0 500 34" fill="currentColor">
                {tickets.map((id, i) => {
                  const slot = people ? customers.indexOf(id) : i
                  return (
                    <g key={i} style={{
                      transform: 'translateX(' + (slot + .5) * step + 'px)',
                      opacity: people && tickets.indexOf(id) !== i ? 0 : 1,
                    }}>
                      <rect x="-5" y="3" width="10" height="28" rx="2" />
                      <path d="M0 15a6.7 6.7 0 1 0 0-13.4A6.7 6.7 0 0 0 0 15ZM-13 30C-13 13 13 13 13 30Q13 32 10 32H-10Q-13 32-13 30Z" />
                    </g>
                  )
                })}
              </svg>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
