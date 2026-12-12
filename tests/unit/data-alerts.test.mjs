import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { analyse, readings, variants } from '../../src/app/case-studies/data-alerts/model.ts'
import { csv, sql } from '../../src/app/case-studies/data-alerts/downloads.ts'

test('the SQL download, browser and CSV agree on three feed scenarios', () => {
  const db = new DatabaseSync(':memory:')
  try {
    const results = db.prepare(sql()).all()
    const lines = csv().trimEnd().split('\r\n')
    assert.equal(lines.length, 1 + 3 * 4 * 12)
    assert.equal(new Set(lines.map(line => line.slice(0, line.lastIndexOf(',')))).size, lines.length)
    assert.equal(lines.filter(line => line.endsWith(',')).length, 6)
    assert.equal(lines.filter(line => line.endsWith(',0')).length, 6)
    assert.deepEqual(results.map(r => [r.scenario, r.received, r.matched_zones, r.matched_before, r.matched_after, r.matched_pct, r.decision]), [
      ['missing', 42, 3, 901, 902, 0.1, 'Check feed'],
      ['zero', 48, 4, 1440, 902, -37.4, 'Investigate'],
      ['restored', 48, 4, 1440, 1368, -5, 'No alert'],
    ])
    for (const [i, variant] of variants.entries()) {
      const row = results[i]
      const { matched, recorded, decision, received, comparableCount } = analyse(readings(variant))
      assert.equal(row.received, received)
      assert.equal(row.matched_zones, comparableCount)
      assert.equal(row.decision, decision)
      for (const [key, values] of Object.entries({ recorded, matched })) {
        assert.equal(row[key + '_before'], values.first)
        assert.equal(row[key + '_after'], values.second)
        assert.equal(row[key + '_pct'], Number(values.change.toFixed(1)))
      }
    }
  } finally { db.close() }
})

test('a later update cannot conceal a missing interval or make a zero baseline comparable', () => {
  const partial = readings('restored')
  partial[0].values[1] = null
  assert.equal(analyse(partial).decision, 'Check feed')
  assert.equal(analyse(partial).zones[0].first, null)
  const zero = readings('zero')
  for (const zone of zero) zone.values.fill(0, 0, 6)
  assert.equal(analyse(zero).decision, 'Check baseline')
  assert.equal(analyse(zero).matched.change, null)
})
