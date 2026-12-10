import { useEffect, useRef, useState } from 'react'
import LoopingYouTube from './LoopingYouTube'

/**
 * A second pinned film, further down the page, built the same way as the one
 * at the top: one sticky video held for the height of two screens, with the
 * content that follows pulled back over it.
 *
 * Screen one is the film, edge to edge, nothing on it. Screen two is the same
 * film still running, darker, with the words over it.
 *
 * There is one <video> in the document for this, so it does not restart or
 * reload at the join; the page moves and the film carries on.
 *
 * Unlike the hero, the scroll position is measured from this element rather
 * than from the top of the document, because this one does not start there.
 */
export default function FeatureStage({
  youtubeId,
  paragraphs,
  maxVeil = 0.6,
  phoneFocus = 50,
  children,
}: {
  youtubeId: string
  /** Where this film's window sits on a phone; see PHONE_FILM_FOCUS. */
  phoneFocus?: number
  /** Set over the second screen, centred, in cream. */
  paragraphs?: string[]
  /**
   * How much darker the film gets by the second screen, added to the 0.2 it
   * starts at. A paragraph needs less than a section full of small type.
   */
  maxVeil?: number
  /** A whole section for the second screen, instead of paragraphs. */
  children?: React.ReactNode
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const wordsRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)

  const [veil, setVeil] = useState(0.2)
  const [muted, setMuted] = useState(true)
  const [shown, setShown] = useState(false)
  const [still] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    let frame = 0
    function onScroll() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const el = stageRef.current
        if (!el) return
        const vh = window.innerHeight || 1
        // How far the stage has travelled up past the top of the window, as a
        // fraction of one screen.
        const t = Math.min(Math.max(-el.getBoundingClientRect().top / vh, 0), 1)
        // Light to begin with, so the film reads as a film, then deep enough
        // that cream type sits comfortably on it.
        setVeil(0.2 + t * maxVeil)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [maxVeil])

  // Both ways, like the cards: the words arrive coming down and settle back
  // out going up.
  useEffect(() => {
    const el = wordsRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), {
      threshold: 0,
      rootMargin: '0px 0px -30% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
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
    <div ref={stageRef} className="relative bg-ink">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <LoopingYouTube id={youtubeId} controlRef={playerRef} phoneFocus={phoneFocus} />
        <div aria-hidden="true" className="absolute inset-0 bg-ink" style={{ opacity: veil }} />
      </div>

      <div className="relative -mt-[100vh]">
        {/* Screen one: the film and nothing else. */}
        <section className="relative h-screen">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            className="absolute bottom-8 right-8 border-b border-cream/40 pb-1 text-[0.65rem] uppercase tracking-[0.22em] text-cream/70 transition-colors hover:border-cream hover:text-cream"
          >
            {muted ? 'Sound on' : 'Sound off'}
          </button>
        </section>

        {/* Screen two: the words, or a whole section, over the same film. */}
        <section className="flex min-h-screen items-center justify-center px-6 py-28">
          {children ? (
            <div
              ref={wordsRef}
              className="w-full"
              style={
                still
                  ? undefined
                  : {
                      opacity: shown ? 1 : 0,
                      translate: shown ? '0 0' : '0 28px',
                      transition:
                        'opacity 1200ms ease-out, translate 1200ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }
              }
            >
              {children}
            </div>
          ) : (
          <div ref={wordsRef} className="mx-auto max-w-3xl">
            {(paragraphs ?? []).map((para, i) => (
              <p
                key={para}
                style={
                  still
                    ? undefined
                    : {
                        opacity: shown ? 1 : 0,
                        translate: shown ? '0 0' : '0 28px',
                        transition:
                          `opacity 1200ms ease-out ${i * 220}ms,` +
                          ` translate 1200ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 220}ms`,
                      }
                }
                // Cream rather than pure white: it is the type colour used
                // everywhere else on ink, and white would be the only thing
                // on the site shouting.
                className="mx-auto mt-6 max-w-[62ch] text-left font-serif text-xl leading-relaxed text-cream first:mt-0 sm:text-2xl"
              >
                {para}
              </p>
            ))}
          </div>
          )}
        </section>
      </div>
    </div>
  )
}
