'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from '../IntentLink'
import BrandMark from '../../ui/BrandMark'
import { NAV_LINKS } from './navigation'
import { usePathname } from 'next/navigation'
import { motion, useScroll } from 'framer-motion'
import { ArrowUpRight, CalendarDays } from 'lucide-react'
import HamburgerIcon from '../../ui/HamburgerIcon'
import MobileMenu from './MobileMenu'
import ContactAvailabilityWarmup from './ContactAvailabilityWarmup'
import styles from '../SiteFrame.module.css'
import { site } from '@/config/site'

export default function Header() {
  const pathname = usePathname()
  const [inProjects, setInProjects] = useState(false)
  useEffect(() => {
    if (pathname !== '/') return
    const projects = document.getElementById('projects')
    if (!projects) return
    // Follow the reading area below the fixed header, even after an anchor jump.
    const observer = new IntersectionObserver(([entry]) => setInProjects(entry.isIntersecting), {
      rootMargin: '-100px 0px -220px 0px',
    })
    observer.observe(projects)
    return () => observer.disconnect()
  }, [pathname])
  const activeHref = (pathname === '/' && inProjects) || pathname.startsWith('/projects/')
    ? '/#projects'
    : pathname
  const { scrollYProgress } = useScroll()
  const [isOpen, setIsOpen] = useState(false)
  const closeMenu = useCallback(() => setIsOpen(false), [])
  // The reading-progress line only makes sense on the long scrolling pages.
  const showProgress = pathname === '/' || pathname === '/about'

  return (
    <>
      <ContactAvailabilityWarmup />
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.wordmark} href="/"><BrandMark />{site.name}</Link>
          <nav className={styles.desktopNav} aria-label="Main navigation">
            {NAV_LINKS.map(([href, label]) => (
              <Link key={href} href={href} className={styles.navLink} aria-current={activeHref === href ? (href === '/#projects' ? 'location' : 'page') : undefined}>{label}<span aria-hidden="true" /></Link>
            ))}
          </nav>
          <div className={styles.actions}>
            <Link href="/contact" className={styles.headerContact} aria-current={pathname === '/contact' ? 'page' : undefined}>
              <span>Let’s connect</span><CalendarDays className={styles.mobileContactIcon} size={19} aria-hidden="true" /><ArrowUpRight className={styles.desktopContactIcon} size={17} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <div className={styles.mobileTrigger}><HamburgerIcon isOpen={isOpen} onClick={() => setIsOpen(true)} controls="mobile-navigation" /></div>
          </div>
        </div>
        {site.exampleContent && (
          <div className={styles.demoNote} data-template-demo>
            <span>Fictional demo</span>
            <a href="https://github.com/Gvasi/career-portfolio-template" target="_blank" rel="noopener noreferrer">
              Use this template<ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        )}
        {showProgress && <motion.div className={styles.progress} aria-hidden="true" style={{ scaleX: scrollYProgress }} />}
      </header>
      <MobileMenu isOpen={isOpen} onClose={closeMenu} pathname={activeHref} />
    </>
  )
}
