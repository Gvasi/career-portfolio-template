import { projects } from '@/content/projects'
import Link from '../IntentLink'
import SoundToggle from './SoundToggle'
import { ArrowUpRight } from 'lucide-react'
import { professionalLinks, socialLinks, SocialIcon } from '../SocialLinks'
import { site } from '@/config/site'
import styles from '../SiteFrame.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerMain}>
          <Link href="/" className={styles.footerIdentity}>
            <span className={styles.monogram} aria-hidden="true">{site.monogram}<span>.</span></span>
            <span><strong>{site.name}</strong><span className={styles.footerLocation}>{site.location.label}</span></span>
          </Link>
          <div className={styles.footerContact}>
            <span className={styles.eyebrow}>Get in touch</span>
            <a href={`mailto:${site.contactEmail}`} className={styles.footerEmail}>
              <SocialIcon name="Email" /><span>{site.contactEmail}</span><ArrowUpRight size={16} aria-hidden="true" />
            </a>
            {site.chat && (
              <a href={site.chat.href} target="_blank" rel="noopener noreferrer" className={styles.footerChat}>
                <SocialIcon name={site.chat.label === 'WhatsApp' ? 'WhatsApp' : 'Chat'} /><span>{site.chat.label}</span><span className={styles.chatLabel}>Say hello</span><ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
          {professionalLinks.length > 0 && (
            <nav aria-label="Professional profiles" className={styles.footerProfiles}>
              <span className={styles.eyebrow}>Elsewhere</span>
              {professionalLinks.map(link => (
                <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer">
                  <SocialIcon name={link.name} /><span>{link.name}</span><ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>
        {site.exampleContent && (
          <p className={styles.exampleNote}>
            The career details in this demo are fictional.{' '}
            <a href="https://github.com/Gvasi/career-portfolio-template" target="_blank" rel="noopener noreferrer">Make this portfolio your own</a>
            {' '}with a template by{' '}
            <a href="https://www.gvasilakopoulos.com" target="_blank" rel="noopener noreferrer">George Vasilakopoulos</a>.
          </p>
        )}
        <div className={styles.footerLinks}>
          {projects.length > 0 && (
            <nav className={styles.footerStories} aria-label="Project stories">
              {projects.map(({ id, title }) => <Link key={id} href={'/projects/' + id}>{title}</Link>)}
              <Link href="/case-studies/data-alerts">BI case study</Link>
            </nav>
          )}
          {socialLinks.length > 0 && (
            <nav className={styles.footerSocials} aria-label="Social profiles">
              {socialLinks.map(link => (
                <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.name} (opens in a new tab)`}>
                  <SocialIcon name={link.name} />
                </a>
              ))}
            </nav>
          )}
        </div>
        <div className={styles.footerBase}>
          <small>© {new Date().getFullYear()} {site.name}. <span>All rights reserved.</span></small>
          <SoundToggle />
          <nav aria-label="Footer navigation">
            <Link href="/">Home</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link><a href="/privacy#cookies">Privacy</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
