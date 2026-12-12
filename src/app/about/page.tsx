import { openGraphSite, ProfileSchema, twitterSite } from '@/app/siteMetadata'
import { Metadata } from 'next'
import { site } from '@/config/site'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import ClientPageWrapper from '@/components/layout/ClientPageWrapper'
import WhatMovesMe from '@/components/sections/WhatMovesMe'
import { AboutExperience, CredentialsVault, ConnectedSignoff } from '@/components/sections/about'

const title = `About ${site.name} — ${site.tagline}`
const description = `${site.name} is a ${site.role} with an operations background, focused on clearer decisions through data, analysis and automation.`

export const metadata: Metadata = {
  title: `About — ${site.role}`,
  description,
  keywords: [site.name, ...site.keywords],
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    ...openGraphSite,
    title,
    description,
    url: '/about',
    type: 'profile',
  },
  twitter: {
    ...twitterSite,
    card: 'summary_large_image',
    title,
    description,
  },
}

export default function AboutPage() {
  return (
    <ClientPageWrapper>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main-content" className="section-stack relative">
        <ProfileSchema description={description} />
        <AboutExperience>
          <div className="v2-container">
            <WhatMovesMe />
          </div>
        </AboutExperience>
        <CredentialsVault />
        <ConnectedSignoff />
      </main>
      <Footer />
    </ClientPageWrapper>
  )
}
