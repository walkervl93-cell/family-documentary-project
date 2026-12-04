import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { BRAND } from '../data/content'
import logo from '../assets/logo.png'

const links = [
  // "The Documentary" is the home page, so the main offering is the first
  // thing in the nav rather than hidden behind the logo.
  { to: '/home', label: 'The Documentary' },
  { to: '/our-why', label: 'Our Why' },
  { to: '/our-process', label: 'Our Process' },
  { to: '/giving-back', label: 'Giving Back' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()

  // Tapping a link navigates without unmounting the header, so the panel
  // would otherwise stay open over the page you just asked for.
  useEffect(() => setOpen(false), [pathname, hash])

  // The home page opens on a full-screen film, so the header sits on the
  // film rather than above it, and only takes a background once the film has
  // scrolled away. It stays fixed in both states: switching between fixed and
  // sticky would hand its height back to the layout and jolt the page.
  const overlay = pathname === '/home'
  const clear = overlay && !scrolled && !open

  useEffect(() => {
    if (!overlay) {
      setScrolled(false)
      return
    }
    let frame = 0
    function onScroll() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        // The stage is two screens tall and dark throughout, so the header
        // stays on the film for both and only takes a background once the
        // page turns back to cream.
        setScrolled(window.scrollY > window.innerHeight * 1.75)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [overlay])

  return (
    <header
      className={`z-40 transition-colors duration-500 ${
        overlay ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } ${
        clear
          ? 'border-b border-transparent bg-transparent text-cream'
          : 'border-b border-ink/10 bg-cream/95 backdrop-blur'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <NavLink to="/home" aria-label={BRAND.name}>
          {/* The mark is drawn in ink, so over the film it has to be flipped
              to read at all. */}
          <img
            src={logo}
            alt={BRAND.name}
            className={`h-8 w-auto md:h-11 ${clear ? 'invert' : ''}`}
          />
        </NavLink>

        <nav className="hidden items-center gap-6 text-sm uppercase tracking-wide md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                clear
                  ? `transition-colors hover:text-cream ${isActive ? 'text-cream' : 'text-cream/70'}`
                  : `transition-colors hover:text-navy ${isActive ? 'text-navy' : 'text-ink/80'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Both buttons stay on phones, just tighter — they're the two
              things a visitor is most likely to want. */}
          <Link
            to="/home#book-consult"
            className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[0.65rem] font-medium uppercase tracking-wide sm:px-4 sm:py-2 sm:text-xs ${
              clear
                ? 'border border-cream/50 text-cream hover:border-cream'
                : 'bg-navy text-cream hover:bg-ink'
            }`}
          >
            Book a Consult
          </Link>
          <a
            href={BRAND.phoneHref}
            className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[0.65rem] font-medium uppercase tracking-wide sm:px-4 sm:py-2 sm:text-xs ${
              clear
                ? 'border border-cream/50 text-cream hover:border-cream'
                : 'bg-ink text-cream hover:bg-navy'
            }`}
          >
            {BRAND.phone}
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className={`-mr-1 flex h-9 w-9 flex-none items-center justify-center rounded-full md:hidden ${
              clear ? 'text-cream hover:bg-cream/10' : 'text-ink hover:bg-ink/5'
            }`}
          >
            {/* Three bars that fold into an X, rather than swapping glyphs, so
                the button doesn't jump as it changes state. */}
            <span className="relative block h-4 w-5">
              <span
                className={`absolute left-0 block h-0.5 w-5 bg-current transition-transform duration-200 ${
                  open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0.5'
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 block h-0.5 w-5 -translate-y-1/2 bg-current transition-opacity duration-200 ${
                  open ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`absolute left-0 block h-0.5 w-5 bg-current transition-transform duration-200 ${
                  open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0.5'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col border-t border-ink/10 px-4 py-2 text-sm uppercase tracking-wide md:hidden">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `border-b border-ink/5 py-3 last:border-0 ${isActive ? 'text-navy' : 'text-ink/80'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
