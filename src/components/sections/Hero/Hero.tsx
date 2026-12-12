'use client'

import Image from 'next/image'
import { ArrowDown, Download, MapPin } from 'lucide-react'
import { professionalLinks } from '@/components/layout/SocialLinks'
import { Github, Linkedin } from '@/components/ui/brandIcons'
import { site } from '@/config/site'
import { hero } from '@/content/home'
import portraitLoader, { PORTRAIT_SOURCE } from './portraitLoader'
import HeroTerminal from './HeroTerminal'
import './hero.css'

const profiles = professionalLinks.map(profile => ({ ...profile, Icon: profile.name === 'LinkedIn' ? Linkedin : Github }))

function Portrait() {
  return (
    <figure className="sg-portrait">
      <div className="sg-photo-print">
        <span className="sg-portrait-face">
          <Image
            src={PORTRAIT_SOURCE}
            loader={portraitLoader}
            alt={site.name}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 767px) 38vw, (max-width: 1250px) 32vw, 402px"
          />
        </span>
      </div>
    </figure>
  )
}

export default function Hero() {
  return (
    <section id="home" className="sg-hero" aria-labelledby="hello">
      <div className="v2-container sg-hero-grid">
        <h1 id="hello">{hero.greetingPrefix}<span>{site.firstName}</span>.</h1>
        <p className="sg-hero-value"><strong>{hero.valueLine}</strong> <span>{hero.secondLine}</span></p>
        <div className="sg-portrait-slot"><Portrait /></div>
        <p className="sg-hero-note">{hero.note}</p>
        <div className="sg-actions-slot">
          <div className="sg-hero-actions">
            <a className="sg-primary-link" href="#projects">
              See my projects <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a className="sg-cv-link" href={site.assets.cv} target="_blank" rel="noopener noreferrer" aria-label="Download CV (PDF, opens in a new tab)">
              <Download size={17} aria-hidden="true" /> Download CV
            </a>
          </div>
          <div className="sg-hero-meta">
            <span><MapPin size={16} aria-hidden="true" />{site.location.label}</span>
            {profiles.map(({ name, href, Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} (opens in a new tab)`}>
                <Icon size={16} aria-hidden="true" />{name}
              </a>
            ))}
            {site.exampleContent && (
              <a href="https://github.com/Gvasi/career-portfolio-template" target="_blank" rel="noopener noreferrer">
                <Github size={16} aria-hidden="true" /> Get the template
              </a>
            )}
          </div>
        </div>
        <div className="sg-terminal-slot"><HeroTerminal /></div>
      </div>
    </section>
  )
}
