import { socialCard } from '@/app/social-card'
import { study } from '../story'

export const dynamic = 'force-static'

export function GET() {
  return socialCard({ title: study.title, statusLabel: 'BI case study', story: { subtitle: study.subtitle } })
}
