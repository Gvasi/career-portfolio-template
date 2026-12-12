import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Hero from '@/components/sections/Hero'
import HowIWork from '@/components/sections/HowIWork'
import TechStack from '@/components/sections/TechStack'
import Projects from '@/components/sections/Projects'
import Cta from '@/components/sections/Cta'
import Footer from '@/components/layout/Footer'
import ClientPageWrapper from '@/components/layout/ClientPageWrapper'

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
}

export default function Home() {
  return (
    <ClientPageWrapper>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main-content" className="home-page no-x-overflow">
        <Hero />
        <div className="home-projects">
          <div className="v2-container"><Projects /></div>
        </div>
        <HowIWork />
        <TechStack />
        <Cta />
      </main>
      <Footer />
    </ClientPageWrapper>
  )
}
