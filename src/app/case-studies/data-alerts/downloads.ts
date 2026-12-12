import { declineThreshold, readings, times, variants } from './model'

// Both downloads describe the same expected slots as the browser view.
const rows = variants.flatMap(scenario => readings(scenario).flatMap(({ name, values }) =>
  values.map((sessions, i) => ({ scenario, zone: name, end: times[i], sessions }))))

export function csv() {
  const escape = (text: string) => '"' + text.replaceAll('"', '""') + '"'
  return ['scenario,zone,interval_end,sessions', ...rows.map(({ scenario, zone, end, sessions }) =>
    [scenario, escape(zone), end, sessions].join(','))].join('\r\n') + '\r\n'
}

// Compute hourly sums at zone level before combining feeds. Require all
// twelve slots, not just a recent reading. A gap midway also invalidates a zone.
export const query = `by_zone AS (
  SELECT scenario, zone,
         COUNT(sessions) AS received,
         SUM(CASE WHEN interval_end <= '21:00' THEN sessions END) AS earlier,
         SUM(CASE WHEN interval_end >  '21:00' THEN sessions END) AS later
  FROM readings
  GROUP BY scenario, zone
), compared AS (
  SELECT scenario,
         SUM(received) AS received,
         SUM(earlier) AS recorded_before,
         SUM(later) AS recorded_after,
         COUNT(*) AS expected_zones,
         COUNT(CASE WHEN received = 12 THEN 1 END) AS matched_zones,
         SUM(CASE WHEN received = 12 THEN earlier END) AS matched_before,
         SUM(CASE WHEN received = 12 THEN later END) AS matched_after
  FROM by_zone
  GROUP BY scenario
)
SELECT scenario, received, recorded_before, recorded_after,
       ROUND(100.0 * (recorded_after - recorded_before)
             / NULLIF(recorded_before, 0), 1) AS recorded_pct,
       matched_zones, matched_before, matched_after,
       ROUND(100.0 * (matched_after - matched_before)
             / NULLIF(matched_before, 0), 1) AS matched_pct,
       CASE
         WHEN matched_zones < expected_zones THEN 'Check feed'
         WHEN recorded_before = 0 THEN 'Check baseline'
         WHEN 100 * recorded_after <= ${100 - declineThreshold} * recorded_before THEN 'Investigate'
         ELSE 'No alert'
       END AS decision
FROM compared
ORDER BY CASE scenario WHEN 'missing' THEN 1 WHEN 'zero' THEN 2 ELSE 3 END;`

export function sql() {
  const quote = (text: string) => "'" + text.replaceAll("'", "''") + "'"
  const values = rows.map(({ scenario, zone, end, sessions }) =>
    '    (' + [quote(scenario), quote(zone), quote(end), sessions ?? 'NULL'].join(', ') + ')')
  return `-- Fictional sessions. Run this read-only query in SQLite.
-- Four zones x twelve expected ten-minute intervals per scenario.
-- Each row ends at interval_end (local time). NULL means no reading arrived.
-- The example alert threshold is a decline of ${declineThreshold}% or more.
WITH readings(scenario, zone, interval_end, sessions) AS (
  VALUES
${values.join(',\n')}
),
${query}
`
}
