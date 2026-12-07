import { BRAND, CLOSING_CTA } from '../data/content'
import logo from '../assets/logo.png'

/**
 * No top margin on the footer. Every page now ends on the full-bleed photo
 * band, and a strip of cream between the band and the footer read as a gap
 * rather than as space.
 */
export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-ink text-cream">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <p className="max-w-2xl font-serif text-xl leading-relaxed">{CLOSING_CTA}</p>

        {/* The newsletter bar used to sit between these two, and carried the
            rule and the space that separated them. Both move here. */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream/15 pt-10 text-sm text-cream/70">
          <div className="flex items-center gap-3">
            {/* The logo PNG carries about 15% of its width in transparent
                margin, so at this height its first letter lands 9px inside
                the box. Pulled back by that much, the mark lines up with the
                sentence above it. */}
            <img src={logo} alt={BRAND.name} className="-ml-[9px] h-7 w-auto invert" />
            <span>{BRAND.tagline}</span>
          </div>
          <div className="flex flex-wrap gap-4">
            <a href={`mailto:${BRAND.email}`} className="hover:text-cream">
              {BRAND.email}
            </a>
            <a href={BRAND.phoneHref} className="hover:text-cream">
              {BRAND.phone}
            </a>
            <a href={BRAND.instagram} target="_blank" rel="noreferrer" className="hover:text-cream">
              Instagram
            </a>
            <a href={BRAND.facebook} target="_blank" rel="noreferrer" className="hover:text-cream">
              Facebook
            </a>
            <a href={BRAND.tiktok} target="_blank" rel="noreferrer" className="hover:text-cream">
              TikTok
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
