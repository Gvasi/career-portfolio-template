import { openGraphSite, ProjectSchema, twitterSite } from '@/app/siteMetadata'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import ClientPageWrapper from '@/components/layout/ClientPageWrapper'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from '@/components/layout/IntentLink'
import { ProjectDestinations } from '@/components/sections/Projects/ProjectActions'
import ProjectArtwork from '@/components/sections/Projects/ProjectArtwork'
import { projects as PROJECTS } from '@/content/projects'
import styles from './story.module.css'

type ProjectPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return PROJECTS.map(({ id }) => ({ slug: id }))
}

function findProject(slug: string) {
  const project = PROJECTS.find(item => item.id === slug)
  if (!project) notFound()
  return project
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = findProject((await params).slug)
  const title = project.title + ' · ' + project.story.subtitle
  const description = project.story.summary
  const url = '/projects/' + project.id
  const image = {
    url: url + '/opengraph-image',
    width: 1200,
    height: 630,
    alt: [project.title, project.story.subtitle, project.statusLabel].join(' · '),
  }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { ...openGraphSite, type: 'article', title, description, url, images: [image] },
    twitter: { ...twitterSite, card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = findProject((await params).slug)
  const { story } = project
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length]
  return (
    <ClientPageWrapper>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header />
      <main className={styles.page} id="main-content">
        <ProjectSchema project={project} />
        <article>
          <div className={styles.opening}>
            <div className="v2-container">
              <Link className={styles.back} href="/#projects"><ArrowLeft size={17} aria-hidden="true"/>Selected projects</Link>
              <div className={styles.intro}>
                <div>
                  <span className={styles.label}>{project.statusLabel}</span>
                  <h1>{project.title}</h1>
                  <p className={styles.subtitle}>{story.subtitle}</p>
                  <p>{story.opening ?? story.summary}</p>
                  <ProjectDestinations links={project.links} title={project.title}/>
                </div>
                <div className={styles.art}><ProjectArtwork project={project} /></div>
              </div>
            </div>
          </div>
          <div className={styles.reading}>
            <section className={styles.split}>
              <div>
                <h2>{story.intro}</h2>
                <p>{story.contribution}</p>
              </div>
              <ol className={styles.parts}>
                {story.map.parts.map(({ title, detail }, index) => (
                  <li key={title}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <div><h3>{title}</h3><p>{detail}</p></div>
                  </li>
                ))}
              </ol>
            </section>
            <section className={styles.split}>
              <h2>Design decisions</h2>
              <div className={styles.decisions}>
                {story.decisions.map((decision, index) => (
                  <details key={decision.question} open={index === 0}>
                    <summary>{decision.question}<Plus size={19} aria-hidden="true"/></summary>
                    <p><strong>{decision.title}</strong> {decision.body}</p>
                    <p>{decision.takeaway}</p>
                  </details>
                ))}
              </div>
            </section>
            <section className={styles.split}>
              <h2>{project.status === 'concept' ? 'Possible tools' : 'How it works'}</h2>
              <div className={styles.decisions}>
                {story.tools.map(tool => (
                  <details key={tool.name}>
                    <summary>
                      <span>{tool.name}<small>{tool.role}</small></span><Plus size={19} aria-hidden="true"/>
                    </summary>
                    <p>{tool.detail}</p><p>{tool.why}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>
          <div className={styles.close}>
            <div className={styles.reading}>
              <span className={styles.label}>{story.learning.label}</span>
              <h2>{story.learning.title}</h2>
              <p>{story.learning.body}</p>
              <h3>What I’d test next</h3><p>{story.next}</p>
              <div className={styles.actions}>
                <Link href="/contact?intent=project">Discuss a project<ArrowRight size={18} aria-hidden="true"/></Link>
                <Link href="/contact">Book a call</Link>
              </div>
            </div>
          </div>
        </article>
        {next !== project && (
          <nav aria-label="Next project" className={styles.reading}>
            <Link href={'/projects/' + next.id} className={styles.next}>
              <span className={styles.label}>Next project</span>
              <span>{next.title}<ArrowRight size={24} aria-hidden="true"/></span>
            </Link>
          </nav>
        )}
      </main>
      <Footer/>
    </ClientPageWrapper>
  )
}
