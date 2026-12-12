import { site } from '@/config/site'
import { socialCard } from './social-card'

export const alt = (site.exampleContent ? 'Career portfolio template · ' : '') + site.name + ' · ' + site.tagline
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpengraphImage() {
  return socialCard()
}
