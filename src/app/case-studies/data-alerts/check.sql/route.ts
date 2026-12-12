import { sql } from '../downloads'

export const dynamic = 'force-static'

export function GET() {
  return new Response(sql(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="data-alerts-check.sql"',
      'X-Robots-Tag': 'noindex',
    },
  })
}
