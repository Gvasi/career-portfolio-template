'use client'

import { useState } from 'react'
import { playSound } from '@/lib/sound'
import { analyse, readings, variants, type Variant } from './model'
import { study } from './story'
import styles from './study.module.css'

const number = new Intl.NumberFormat('en-GB')
function percent(value: number | null) {
  if (value === null) return 'Unknown'
  return (value < 0 ? '−' : value > 0 ? '+' : '') + Math.abs(value).toFixed(1) + '%'
}

function Reading({ value }: { value: number | null }) {
  // All eight bars share the same scale. Missing totals have no bar.
  return (
    <td>
      {value === null ? <span className={styles.missing}>Missing</span> : number.format(value)}
      <span className={styles.track} aria-hidden="true" data-gap={value === null}>
        <span style={{ transform: 'scaleX(' + (value ?? 0) / 600 + ')' }} />
      </span>
    </td>
  )
}

export default function AlertExperiment() {
  const [variant, setVariant] = useState<Variant>('missing')
  const rows = readings(variant)
  const { zones, matched, recorded, comparableCount, received } = analyse(rows)
  const { title, detail } = study.decisions[variant]
  return (
    <div className={styles.demo} data-variant={variant}>
      <fieldset className={styles.options}>
        <legend>West’s last six readings</legend>
        <div>
          {variants.map(id => (
            <label key={id}>
              <input type="radio" name="west" value={id} checked={variant === id}
                onChange={() => { playSound('select'); setVariant(id) }} />
              <span>{study.decisions[id].label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <figure className={styles.chart}>
        <figcaption>
          <strong>Sessions by zone</strong>
          <span>{received} of {rows.length * rows[0].values.length} readings</span>
        </figcaption>
        <table aria-label="Sessions in each hour by zone">
          <thead>
            <tr><th scope="col">Zone</th><th scope="col">20:00–21:00</th><th scope="col">21:00–22:00</th></tr>
          </thead>
          <tbody>
            {zones.map(zone => (
              <tr key={zone.name}>
                <th scope="row">{zone.name}</th>
                <Reading value={zone.first} />
                <Reading value={zone.second} />
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><th scope="row">Recorded</th><td>{number.format(recorded.first)}</td><td>{number.format(recorded.second)}</td></tr>
          </tfoot>
        </table>
      </figure>
      <div className={styles.outcome} role="status" aria-atomic="true">
        <dl>
          <div>
            <dt>Recorded change</dt><dd>{percent(recorded.change)}</dd>
          </div>
          <div>
            <dt>Same {comparableCount} zones</dt><dd>{percent(matched.change)}</dd>
          </div>
        </dl>
        <p className={styles.comparison}>
          {number.format(matched.first)} to {number.format(matched.second)} sessions across {comparableCount} complete zones
        </p>
        <div key={variant} className={styles.call}>
          <h2>{title}</h2>
          <p>{detail}</p>
        </div>
      </div>
    </div>
  )
}
