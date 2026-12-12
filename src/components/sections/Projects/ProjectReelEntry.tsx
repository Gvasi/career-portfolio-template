'use client'

import { motion, useTransform, type MotionValue } from 'framer-motion'
import Image from 'next/image'
import type { ProjectCardData } from './projectTypes'
import styles from './Projects.module.css'

export function ProjectThumbnail({ item }: { item: ProjectCardData }) {
  return <div className={styles.thumbnail} data-cover={item.id}><Image src={item.thumbnail} alt="" width={85} height={56} sizes="76px"/></div>
}

export const previewName = (item: ProjectCardData) => item.shortName ?? item.title

/** Shared progress keeps the floating folios continuous through loop boundaries. */
export default function ProjectReelEntry({ item, ordinal, cursor, moving, progress, height, reduced, onSelect }: {
  item: ProjectCardData; ordinal: number; cursor: number; moving: boolean; progress: MotionValue<number>; height: number; reduced: boolean
  onSelect: () => void
}) {
  const y = useTransform(progress, value => Math.sin(Math.max(-2.5, Math.min(2.5, ordinal - value)) * .38) * height * .99 / Math.sin(.38))
  const rotateX = useTransform(progress, value => reduced ? 0 : (ordinal - value) * -8)
  const scale = useTransform(progress, value => reduced ? 1 : 1 - Math.min(2.5, Math.abs(ordinal - value)) * .055)
  const z = useTransform(progress, value => reduced ? 0 : -Math.min(2.5, Math.abs(ordinal - value)) * 32)
  const opacity = useTransform(progress, value => Math.max(0, Math.min(1, 2 - Math.abs(ordinal - value))))
  const zIndex = useTransform(progress, value => 10 - Math.round(Math.abs(ordinal - value) * 2))
  const active = ordinal === cursor
  const accessible = active || (!moving && Math.abs(ordinal - cursor) <= 1)
  return <article className={styles.reelItem} data-project-slot={item.id} data-selected={active} inert={!accessible} aria-hidden={!accessible}>
    <motion.div className={styles.reelEntry} style={{ y, rotateX, scale, z, opacity, zIndex }}>
      <div className={styles.reelFace}>
        <button type="button" className={styles.openButton} aria-label={'Select project: ' + item.title} aria-pressed={active} aria-disabled={moving} onClick={onSelect}/>
        <ProjectThumbnail item={item}/>
        <div className={styles.copy} aria-hidden="true"><span className={styles.title}>{item.title}</span><span className={styles.status} data-status={item.status}>{item.statusLabel}</span></div>
      </div>
    </motion.div>
  </article>
}
