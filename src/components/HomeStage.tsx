import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LoopingYouTube from './LoopingYouTube'
import { BRAND, DOCUMENTARY_STYLES, MEDIA, WHAT_WE_OFFER, YOUTUBE } from '../data/content'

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
 * the hero legible to something close to a scrim, so the cards in the second
 * screen read against it.
 *
 * Silent, because no browser will autoplay a video with sound, and because a
 * film that starts talking at you is the opposite of what this is for.
 */
export default function HomeStage() {
  const [veil, setVeil] = useState(0.3)
  const [titleFade, setTitleFade] = useState(1)
  const playerRef = useRef<any>(null)
  const [muted, setMuted] = useState(true)
  const [open, setOpen] = useState<Style | null>(null)
  const cardsRef = useRef<HTMLUListElement>(null)
  const [shown, setShown] = useState(false)

  // One observer for the whole row, not one per card, so the cards always
  // arrive in order however fast the page is scrolled past them.
  //
  // It is never disconnected, so this runs both ways: the row rises into
  // place on the way down and settles back out of it on the way up, as many
  // times as you like.
  useEffect(() => {
    const el = cardsRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setShown(entry.isIntersecting),
      // The negative bottom margin is the point: without it this fires when
      // the row has barely crossed the fold, and the whole sequence is over
      // before the cards are somewhere you are looking.
      { threshold: 0, rootMargin: '0px 0px -25% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    let frame = 0
    function onScroll() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const vh = window.innerHeight || 1
        const y = window.scrollY
        const t = Math.min(Math.max(y / vh, 0), 1)
        // Rolex darkens the whole frame to black before the cards arrive,
        // rather than settling at a half-light. Not quite 1, so the film is
        // still faintly moving under the cards rather than switched off.
        setVeil(0.3 + t * 0.62)
        // The hero line fades out over the first half-screen, well before
        // the film itself has finished darkening.
        setTitleFade(1 - Math.min(Math.max(y / (vh * 0.55), 0), 1))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  function toggleSound() {
    const yt = playerRef.current
    if (!yt) return
    if (muted) {
      yt.unMute()
      yt.setVolume(100)
    } else {
      yt.mute()
    }
    setMuted(!muted)
  }

  return (
    <div className="relative bg-ink">
      {/* The pinned film. aria-hidden because it carries no information that
          is not also in the text over it. */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Rembert's film, silent and looping. */}
        <LoopingYouTube id={YOUTUBE.homeHero} controlRef={playerRef} />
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
        <section className="relative flex h-screen flex-col items-center justify-end px-6 pb-24 text-center text-cream sm:pb-32">
          {/* The whole hero line fades as it rises, rather than simply
              scrolling off the top. A real box, not display:contents, since
              opacity needs something to apply to. */}
          <div
            style={{ opacity: titleFade }}
            className="flex flex-col items-center"
          >
            <h1 className="font-serif text-4xl italic leading-tight sm:text-5xl">
              {BRAND.tagline}
            </h1>
            <p className="mt-5 max-w-xl font-serif text-lg italic leading-relaxed text-cream/85">
              {BRAND.description}
            </p>
            <Link
              to="/our-process"
              className="mt-9 border-b border-cream/50 pb-1 text-[0.7rem] uppercase tracking-[0.25em] text-cream transition-colors hover:border-cream"
            >
              Explore the process
            </Link>
          </div>

          {/* The film starts silent because no browser will autoplay sound,
              and this is now the only place it plays, so there has to be a
              way to hear it. */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            className="absolute bottom-8 right-8 border-b border-cream/40 pb-1 text-[0.65rem] uppercase tracking-[0.22em] text-cream/70 transition-colors hover:border-cream hover:text-cream"
          >
            {muted ? 'Sound on' : 'Sound off'}
          </button>
        </section>

        {/* Screen two: the same film still running, darker, with the four
            ways a documentary can be made laid over it. */}
        <section className="flex min-h-screen flex-col justify-center px-6 pb-24 pt-32 text-cream sm:pt-28">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-center font-serif text-3xl sm:text-4xl">
              A documentary that fits your family
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-relaxed text-cream/70">
              {WHAT_WE_OFFER}
            </p>

            {/* Four cards with air between them, rising one after another
                as the row comes into view. The delay is per card rather than
                per card's own observer: one observer on the row means they
                always arrive in order, left to right, however fast you
                scroll past.

                Each plays its own example clip, silent and looping, which is
                what these clips were cut for. */}
            <ul ref={cardsRef} className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {DOCUMENTARY_STYLES.map((style, i) => (
                <li
                  key={style.id}
                  style={{
                    transitionDelay: `${i * 300}ms`,
                    // A long tail rather than a linear ease: it leaves
                    // quickly and arrives slowly, which is what reads as
                    // floating rather than sliding.
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`transition-all duration-[2000ms] motion-reduce:transition-none ${
                    shown ? 'translate-y-0 opacity-100' : 'translate-y-28 opacity-0'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(style)}
                    className="group block w-full text-left"
                  >
                    {/* Nothing over the picture now: the caption sits below
                        the frame, so the footage is never covered and the
                        names are read against the page instead of against
                        whatever the clip happens to be showing. */}
                    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-2xl">
                      <StyleClip
                        src={MEDIA[style.videoKey as keyof typeof MEDIA] as string}
                        poster={style.image}
                        focus={style.focus}
                      />
                    </span>
                    <span className="mt-5 block text-[0.65rem] uppercase tracking-[0.22em] text-cream/55">
                      {style.label}
                    </span>
                    <span className="mt-2 block font-serif text-lg leading-tight text-cream/85 transition-colors duration-500 group-hover:text-cream">
                      {style.name}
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
          to="/#book-consult"
          onClick={onClose}
          className="mt-8 inline-block border-b border-cream/50 pb-1 text-[0.7rem] uppercase tracking-[0.25em] transition-colors hover:border-cream"
        >
          Book a free consult
        </Link>
      </div>
    </div>
  )
}

/**
 * One card's example clip: silent, looping, and only fetched once the card is
 * near the viewport. Four videos set to load at once would cost more than the
 * whole page before it.
 *
 * The poster is the still that shows until the clip has something to paint,
 * so the card is never an empty black rectangle.
 */
function StyleClip({
  src,
  poster,
  focus,
}: {
  src?: string
  poster: string
  /** Where the subject actually is in the frame, as object-position. */
  focus: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [load, setLoad] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true)
          io.disconnect()
        }
      },
      { rootMargin: '600px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (load) ref.current?.play().catch(() => {})
  }, [load])

  if (!src) {
    return (
      <img
        src={poster}
        alt=""
        style={{ objectPosition: focus }}
        className="absolute inset-0 h-full w-full rounded-2xl object-cover"
      />
    )
  }

  return (
    <video
      ref={ref}
      src={load ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay
      preload={load ? 'auto' : 'none'}
      aria-hidden="true"
      style={{ objectPosition: focus }}
      // The corner radius is repeated here, not just on the card. A scaled
      // video is composited on its own layer and a parent's overflow-hidden
      // does not always clip it, which is why some cards came out with
      // square corners and some did not.
      className="absolute inset-0 h-full w-full rounded-2xl object-cover brightness-[0.85] transition-all duration-700 ease-out group-hover:scale-105 group-hover:brightness-105 motion-reduce:transition-none"
    />
  )
}
