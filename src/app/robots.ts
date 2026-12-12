import { site, SITE_URL } from "@/config/site"
import { isDemoMode } from '@/lib/demo'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  // Crawlers must be able to read the demo’s noindex metadata.
  const showSitemap = !site.exampleContent && !isDemoMode()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    ...(showSitemap ? { sitemap: SITE_URL + '/sitemap.xml' } : {}),
  }
}
