import { NOTES } from '@/content/home'

type Row = readonly [label: string, value: string, emphasis?: 'focus' | 'flag' | 'removed']

type SheetProps = {
  title: string
  detail: string
  rows: readonly Row[]
  total?: 'correct' | 'inflated'
}

/** The same ruled layout for a message, a calculation and a calendar entry.
 * Use phrasing content so the report can live inside a native button. */
export function NoteSheet({ title, detail, rows, total }: SheetProps) {
  return (
    <span className="note-sheet">
      <span className="note-sheet-heading">
        <span>{title}</span>
        <span className="note-detail" data-total={total}>{detail}</span>
      </span>
      <span className="note-rows">
        {rows.map(([label, value, emphasis], index) => (
          <span className="note-row" data-emphasis={emphasis} key={index}>
            <span className="note-label">{label}</span>
            <span className="note-value">{value}</span>
          </span>
        ))}
      </span>
    </span>
  )
}

export function InvoiceIllustration({ step }: { step: number }) {
  const [first, second] = NOTES.ai.amounts
  const fixed = step === 3
  const inflated = step > 0 && !fixed
  // Distinct invoice numbers can legitimately have the same amount.
  const rows: Row[] = [
    ['INV-104', `€${first}`, fixed ? 'focus' : step === 2 ? 'flag' : undefined],
    ['INV-105', `€${second}`],
  ]
  if (step > 0) rows.push(['INV-104', `€${first}`, fixed ? 'removed' : step === 2 ? 'flag' : undefined])

  return (
    <NoteSheet
      title="Sample total"
      detail={`€${first + second + (inflated ? first : 0)}`}
      total={inflated ? 'inflated' : 'correct'}
      rows={rows}
    />
  )
}

export function PeopleIllustration({ step }: { step: number }) {
  const { event, day, invitees, times } = NOTES.people
  const [original, revised] = times
  const rows: Row[][] = [
    [[invitees[0], original], [invitees[1], revised]],
    [['Email', original], ['Calendar', revised]],
    [['Old email', original, 'removed'], ['Calendar', revised, 'focus']],
    [['Shared invite', revised, 'focus'], ['Guests', String(invitees.length)]],
  ]
  return <NoteSheet title={event} detail={day} rows={rows[step]} />
}

export function BookingIllustration({ step }: { step: number }) {
  const { event, day, times } = NOTES.build
  const [first, next] = times
  const rows: Row[][] = [
    [[first, 'Open'], [next, 'Open']],
    [[first, 'Selected', 'focus'], [next, 'Open']],
    [[first, 'Taken', 'flag'], [next, 'Open']],
    [[first, 'Taken'], [next, 'Booked', 'focus']],
  ]
  return <NoteSheet title={event} detail={day} rows={rows[step]} />
}
