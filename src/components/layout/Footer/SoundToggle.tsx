'use client'

import { useSyncExternalStore } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { setSoundEnabled, soundEnabled, subscribeSound } from '@/lib/sound'
import styles from '../SiteFrame.module.css'

const serverEnabled = () => true

export default function SoundToggle() {
  const enabled = useSyncExternalStore(subscribeSound, soundEnabled, serverEnabled)
  const Icon = enabled ? Volume2 : VolumeX
  return (
    <button
      type="button"
      className={styles.sound}
      onClick={() => setSoundEnabled(!enabled)}
      aria-label="Interaction sounds"
      aria-pressed={enabled}
    >
      <Icon aria-hidden="true" size={16} strokeWidth={1.8} /> Sound {enabled ? 'on' : 'off'}
    </button>
  )
}
