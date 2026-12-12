import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ImageResponse } from 'next/og'
import { site, SITE_HOST } from '@/config/site'

// The inputs live under src/assets (not public/): the bundler traces them into
// the deployed output because `new URL(..., import.meta.url)` stays a literal,
// hence the three separate constants. The fonts are Poppins (SIL OFL 1.1, see
// docs/licenses/OFL-Poppins.txt); the portrait is the placeholder illustration.
const PORTRAIT_URL = new URL('../assets/opengraph/portrait.png', import.meta.url)
const FONT_REGULAR_URL = new URL('../assets/fonts/poppins-regular.ttf', import.meta.url)
const FONT_BOLD_URL = new URL('../assets/fonts/poppins-bold.ttf', import.meta.url)

async function loadAsset(url: URL, relativePath: string): Promise<Buffer | null> {
  try {
    if (url.protocol === 'file:') {
      return await readFile(fileURLToPath(url))
    }
    const response = await fetch(url)
    if (response.ok) {
      return Buffer.from(await response.arrayBuffer())
    }
  } catch {
    // Fall through to the filesystem lookup below.
  }

  try {
    return await readFile(join(process.cwd(), 'src', 'assets', relativePath))
  } catch {
    return null
  }
}

type CardDetails = { title: string; statusLabel: string; story: { subtitle: string } }

export async function socialCard(project?: CardDetails) {
  const [portraitBuffer, regularFont, boldFont] = await Promise.all([
    loadAsset(PORTRAIT_URL, 'opengraph/portrait.png'),
    loadAsset(FONT_REGULAR_URL, 'fonts/poppins-regular.ttf'),
    loadAsset(FONT_BOLD_URL, 'fonts/poppins-bold.ttf'),
  ])

  const portrait = portraitBuffer
    ? `data:image/png;base64,${portraitBuffer.toString('base64')}`
    : null

  const fonts = [
    regularFont && { name: 'Poppins', data: regularFont, weight: 400 as const, style: 'normal' as const },
    boldFont && { name: 'Poppins', data: boldFont, weight: 700 as const, style: 'normal' as const },
  ].filter((font): font is NonNullable<typeof font> => Boolean(font))

  const fontFamily = fonts.length > 0 ? 'Poppins' : undefined

  const identity = site.name
  const label = site.exampleContent ? 'Career portfolio template' : site.role
  const host = SITE_HOST.replace(/^www\./, '')
  const isProject = Boolean(project)
  const title = project?.title ?? identity
  const headingSize = title.length > 30 ? 56 : title.length > 16 ? 76 : 88

  return new ImageResponse(
    <div style={{
      width: '100%', height: '100%', background: '#faf9f6', color: '#06254a',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '56px 66px', fontFamily,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: 648 }}>
        <div style={{ display: 'flex', fontSize: 26, color: '#08796e', fontWeight: 700 }}>
          {isProject ? identity + '  /  ' + project?.statusLabel : label}
        </div>
        <div style={{
          display: 'flex', fontSize: headingSize, fontWeight: 700, lineHeight: 1.06, letterSpacing: -3,
          marginTop: 32, marginBottom: 24,
        }}>{title}</div>
        <div style={{ display: 'flex', whiteSpace: 'pre-wrap', color: '#38536a', fontSize: 32, lineHeight: 1.35, maxWidth: project ? 460 : 636 }}>
          {project?.story.subtitle ?? (site.tagline + '\n' + site.location.label)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', color: '#08796e', fontSize: 23, marginTop: 44 }}>
          <div style={{ width: 38, height: 3, backgroundColor: '#08796e', marginRight: 14 }}/>
          {host}
        </div>
      </div>
      {portrait && (
        // ImageResponse renders the image bytes directly, outside the browser.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={portrait} width={340} height={340} alt="" style={{ borderRadius: 24, objectFit: 'cover' }}/>
      )}
    </div>,
    { width: 1200, height: 630, fonts: fonts.length > 0 ? fonts : undefined }
  )
}
