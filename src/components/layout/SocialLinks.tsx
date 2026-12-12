import { Mail, MessageCircle } from 'lucide-react'
import { Instagram, Github, Linkedin } from '@/components/ui/brandIcons'
import { site } from '@/config/site'

/** The footer and phone menu profiles come from the public site configuration. */
export const professionalLinks = site.exampleContent ? [] : [
  { name: 'LinkedIn', href: site.linkedin },
  { name: 'GitHub', href: site.github },
] as const

export const socialLinks = site.exampleContent ? [] : site.socialRail

type IconName = 'TikTok' | 'Instagram' | 'YouTube' | 'X' | 'Facebook' | 'GitHub' | 'LinkedIn' | 'Email' | 'WhatsApp' | 'Chat'

/** Match optical bounds, rather than differently padded logo canvases. */
export function SocialIcon({ name }: { name: IconName }) {
  const common = { size: 20, strokeWidth: 1.65, 'aria-hidden': true as const }
  if (name === 'Instagram') return <Instagram {...common} />
  if (name === 'GitHub') return <Github {...common} />
  if (name === 'LinkedIn') return <Linkedin {...common} />
  if (name === 'Email') return <Mail {...common} />
  if (name === 'Chat') return <MessageCircle {...common} />
  if (name === 'WhatsApp') return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
  if (name === 'YouTube') return <svg viewBox="2.5 2.5 19 19" fill="currentColor" aria-hidden="true"><path d="M19.67 8.14a2 2 0 0 0-1.42-1.43A49 49 0 0 0 12 6.38a49 49 0 0 0-6.25.33 2 2 0 0 0-1.42 1.43A21 21 0 0 0 4 12c0 1.3.1 2.6.33 3.88a2 2 0 0 0 1.42 1.4c2.07.25 4.16.35 6.25.33 2.09.02 4.18-.08 6.25-.33a2 2 0 0 0 1.42-1.4c.23-1.28.34-2.58.33-3.88.01-1.29-.1-2.59-.33-3.86ZM10.36 14.39V9.63L14.55 12Z" /></svg>
  if (name === 'X') return <svg viewBox="123 133 266 244" fill="currentColor" aria-hidden="true"><path d="M323.74 148.35h36.12l-78.91 90.2 92.83 122.73h-72.69l-56.93-74.43-65.15 74.43h-36.14l84.4-96.47-89.05-116.46h74.53l51.46 68.04 59.53-68.04zm-12.68 191.31h20.02l-129.2-170.82H180.4l130.66 170.82z" /></svg>
  if (name === 'Facebook') return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.04C6.5 2.04 2 6.53 2 12.06c0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7A10.02 10.02 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z" /></svg>
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.66 1.03c1.64-.03 3.26-.01 4.89-.03.05 2.03.88 3.86 2.19 5.21A8.32 8.32 0 0 0 29 8.45v5.04a13.57 13.57 0 0 1-7.35-2.38c-.01 3.65.01 7.3-.03 10.93a9.37 9.37 0 0 1-9.07 8.94 9.4 9.4 0 0 1-9.67-8.4c-.02-.63-.04-1.25-.01-1.86a9.42 9.42 0 0 1 10.91-8.35c.03 1.85-.05 3.7-.05 5.55a4.29 4.29 0 0 0-5.47 2.65 4.3 4.3 0 0 0 4.03 5.63 4.26 4.26 0 0 0 3.63-2.02c.27-.37.45-.82.51-1.32.13-2.24.08-4.46.09-6.7.01-5.03-.01-10.06.02-15.13Z" /></svg>
}
