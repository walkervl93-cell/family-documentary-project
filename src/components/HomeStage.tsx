import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, DOCUMENTARY_STYLES, MEDIA, WHAT_WE_OFFER } from '../data/content'

type Style = (typeof DOCUMENTARY_STYLES)[number]

/**
 * The top of the home page: one film, playing once, behind two screens.
 *
 * The video is a sticky element pinned for the height of the stage, and the
 * content that follows is pulled back over it with a negative margin. That
 * matters more than it sounds: there is a single <video> in the document, so
 * the film does not restart, stutter or reload when the second screen arrives.
 * It simply keeps running while the page moves over it.
 *
 * The black veil over it deepens as you scroll, from a light wash that keeps
 * the hero legible to something close to a scrim, so the squares in the second
 * screen read against it.
 *
 * Silent, because no browser will autoplay a video with sound, and because a
 * film that starts talking at you is the opposite of what this is for.
 */
export default function HomeStage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [veil, setVeil] = useState(0.32)
  const [open, setOpen] = useState<Style | null>(null)
  const [hover, setHover] = useState<number | null>(null)

  // Safari and iOS sometimes ignore the autoplay attribute even on a muted
  // video; asking directly is reliable, and a rejection is harmless.
  useEffect(() => {
    videoRef.current?.play().catch(() => {})
  }, [])

  useEffect(() => {
    let frame = 0
    function onScroll() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const vh = window.innerHeight || 1
        const t = Math.min(Math.max(window.scrollY / vh, 0), 1)
        setVeil(0.32 + t * 0.44)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="relative bg-ink">
      {/* The pinned film. aria-hidden because it carries no information that
          is not also in the text over it. */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <video
          ref={videoRef}
          src={MEDIA.homeHeroVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-ink"
          style={{ opacity: veil }}
        />
        {/* A soft scrim under the header, which has no background of its own
            over the film. Without it the logo and links sit on whatever the
            footage happens to be doing. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/70 to-transparent"
        />
      </div>

      <div className="relative -mt-[100vh]">
        {/* Screen one: the film, and as little else as possible. */}
        <section className="flex h-screen flex-col items-center justify-end px-6 pb-24 text-center text-cream sm:pb-32">
          <h1 className="font-serif text-4xl italic leading-tight sm:text-5xl">{BRAND.tagline}</h1>
          <p className="mt-5 max-w-xl font-serif text-lg italic leading-relaxed text-cream/85">
            {BRAND.description}
          </p>
          <Link
            to="/our-process"
            className="mt-9 border-b border-cream/50 pb-1 text-[0.7rem] uppercase tracking-[0.25em] text-cream transition-colors hover:border-cream"
          >
            Explore the process
          </Link>
        </section>

        {/* Screen two: the same film still running, darker, with the three
            ways a documentary can be made laid over it. */}
        <section className="flex min-h-screen flex-col justify-center px-6 pb-24 pt-32 text-cream sm:pt-28">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-center font-serif text-3xl sm:text-4xl">
              A documentary that fits your family
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-relaxed text-cream/70">
              {WHAT_WE_OFFER}
            </p>

            {/* Three panels touching, each square at rest: the row is three
                times as wide as it is tall, so thirds of it are squares.
                Hovering one grows its share of the row and shrinks the other
                two, which is why the row's height is fixed by the container
                rather than by the panels. The picture is object-cover, so a
                panel reframes as it widens instead of stretching. */}
            <div
              className="mt-14 hidden aspect-[3/1] w-full sm:flex"
              onMouseLeave={() => setHover(null)}
            >
              {DOCUMENTARY_STYLES.map((style, i) => (
                <button
                  key={style.id}
                  type="button"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onClick={() => setOpen(style)}
                  style={{ flexGrow: hover === null ? 1 : hover === i ? 1.75 : 0.62 }}
                  className="group relative h-full basis-0 overflow-hidden text-left transition-[flex-grow] duration-700 ease-out motion-reduce:transition-none"
                >
                  <img
                    src={style.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover brightness-[0.72] transition-[filter] duration-700 ease-out group-hover:brightness-105 motion-reduce:transition-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 block p-6 text-cream">
                    <span className="block text-[0.65rem] uppercase tracking-[0.22em] text-cream/65">
                      {style.label}
                    </span>
                    <span className="mt-2 block font-serif text-xl leading-tight lg:text-2xl">
                      {style.name}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {/* On a phone there is no hover to widen anything, so the panels
                stack as plain squares. */}
            <ul className="mt-12 grid gap-4 sm:hidden">
              {DOCUMENTARY_STYLES.map((style) => (
                <li key={style.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(style)}
                    className="relative block aspect-square w-full overflow-hidden text-left"
                  >
                    <img
                      src={style.image}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover brightness-[0.8]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent"
                    />
                    <span className="absolute inset-x-0 bottom-0 block p-5 text-cream">
                      <span className="block text-[0.65rem] uppercase tracking-[0.22em] text-cream/65">
                        {style.label}
                      </span>
                      <span className="mt-2 block font-serif text-xl leading-tight">
                        {style.name}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {open && <StyleDialog style={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/**
 * What a square opens: the example clip for that style, large, with the full
 * description and the one thing to do next.
 */
function StyleDialog({ style, onClose }: { style: Style; onClose: () => void }) {
  const clip = MEDIA[style.videoKey as keyof typeof MEDIA] as string | undefined

  // Esc closes, and the page behind must not scroll while this is open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={style.name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/95 p-6 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl text-cream"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 p-2 text-[0.7rem] uppercase tracking-[0.22em] text-cream/60 hover:text-cream"
          >
            Close
          </button>
        </div>

        {clip ? (
          <video
            src={clip}
            autoPlay
            loop
            playsInline
            controls
            className="w-full bg-ink"
          />
        ) : (
          <img src={style.image} alt="" className="w-full object-cover" />
        )}

        <h3 className="mt-8 font-serif text-2xl sm:text-3xl">{style.name}</h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-cream/75">{style.copy}</p>

        <Link
          to="/home#book-consult"
          onClick={onClose}
          className="mt-8 inline-block border-b border-cream/50 pb-1 text-[0.7rem] uppercase tracking-[0.25em] transition-colors hover:border-cream"
        >
          Book a free consult
        </Link>
      </div>
    </div>
  )
}
