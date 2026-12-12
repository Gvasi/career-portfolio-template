import { csv } from '../downloads'

export const dynamic = 'force-static'

export function GET() {
  return new Response(csv(), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="data-alerts-readings.csv"',
      'X-Robots-Tag': 'noindex',
    },
  })
}
