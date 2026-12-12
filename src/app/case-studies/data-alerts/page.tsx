import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import ClientPageWrapper from '@/components/layout/ClientPageWrapper'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { StructuredData, openGraphSite, twitterSite } from '@/app/siteMetadata'
import { SITE_URL } from '@/config/site'
import { declineThreshold } from './model'
import { query } from './downloads'
import { study } from './story'
import AlertExperiment from './AlertExperiment'
import styles from './study.module.css'

const { shareTitle: title, description, path } = study
const image = {
  url: path + '/opengraph-image',
  width: 1200, height: 630,
  alt: [study.title, study.subtitle, study.sample].join(' · '),
}
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { ...openGraphSite, type: 'article', title, description, url: path, images: [image] },
  twitter: { ...twitterSite, card: 'summary_large_image', title, description, images: [image] },
}

export default function DataAlertsPage() {
  return (
    <ClientPageWrapper>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header />
      <main className={styles.page} id="main-content">
        <StructuredData data={{
          '@type': 'TechArticle', url: SITE_URL + path, headline: study.title, description,
          image: SITE_URL + image.url, author: { '@id': SITE_URL + '/#person' },
          isPartOf: { '@id': SITE_URL + '/#website' },
        }} />
        <article className="v2-container">
          <div className={styles.context}>
            <Link href="/#how-i-work"><ArrowLeft size={17} aria-hidden="true" />Simulations</Link>
            <span>BI case study · {study.sample}</span>
          </div>
          <h1>{study.title}</h1>
          <p className={styles.intro}>{study.intro}</p>
          <AlertExperiment />
          <section className={styles.method} aria-labelledby="check-heading">
            <div>
              <h2 id="check-heading">How the alert works.</h2>
              <p>Every ten minutes, each zone reports how many sessions started. I built a SQL check that expects 48 readings over two hours.</p>
              <p>If any are missing, I’d alert the data team and compare only the zones with all twelve readings. With full coverage, a drop of {declineThreshold}% or more goes to operations.</p>
              <p>The threshold is a sample rule. I’d test it against past shifts and ask managers which alerts led to a useful action.</p>
            </div>
            <div className={styles.files}>
              <h2>Run it yourself.</h2>
              <p>The SQL script runs all three scenarios in SQLite. You can also open the CSV in Excel or Power BI. A blank cell means the reading never arrived.</p>
              <div>
                <a href={path + '/check.sql'} download><Download size={17} aria-hidden="true" />Download SQL</a>
                <a href={path + '/readings.csv'} download><Download size={17} aria-hidden="true" />Get the CSV</a>
              </div>
            </div>
          </section>
          <details className={styles.query}>
            <summary>Read the SQL <ChevronDown size={18} aria-hidden="true" /></summary>
            <p>The download includes the example rows before this part of the query.</p>
            <pre tabIndex={0} role="region" aria-label="SQL check"><code>{query}</code></pre>
          </details>
          <div className={styles.end}>
            <p>Which number would you double-check?</p>
            <Link href="/contact?intent=project">Talk through a problem <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </article>
      </main>
      <Footer />
    </ClientPageWrapper>
  )
}
