import { site } from '@/config/site'

export default function BrandMark() {
  return (
    <svg viewBox="0 0 46 34" aria-hidden="true" focusable="false">
      <text x="1" y="27" fill="currentColor" fontSize={site.monogram.length > 2 ? 19 : 26} fontWeight="600" letterSpacing="-1">
        {site.monogram}
      </text>
    </svg>
  )
}
