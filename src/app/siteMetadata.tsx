import type { ProjectCardData } from '@/components/sections/Projects/projectTypes'
import { site, SITE_URL } from '@/config/site'
import { isDemoMode } from '@/lib/demo'

export const indexable = !site.exampleContent && !isDemoMode()
export const profileName = site.name
export const openGraphSite = { siteName: profileName + ' Portfolio', locale: 'en_US' }
export const twitterSite = site.twitterHandle ? { creator: site.twitterHandle } : {}

const person = { '@id': SITE_URL + '/#person' }
const website = { '@id': SITE_URL + '/#website' }

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  if (!indexable) return null
  // A project title can contain markup. Keep it inside the JSON value.
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export function ProfileSchema({ description }: { description: string }) {
  return <StructuredData data={{
    '@type': 'ProfilePage',
    '@id': SITE_URL + '/about#profile',
    url: SITE_URL + '/about',
    name: 'About ' + profileName,
    description,
    mainEntity: person,
    isPartOf: website,
  }} />
}

export function ProjectSchema({ project }: { project: ProjectCardData }) {
  const url = SITE_URL + '/projects/' + project.id
  return <StructuredData data={{
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': url + '#project',
        url,
        name: project.title,
        headline: project.story.subtitle,
        description: project.story.summary,
        creativeWorkStatus: project.statusLabel,
        author: person,
        isPartOf: website,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: project.title, item: url },
        ],
      },
    ],
  }} />
}
