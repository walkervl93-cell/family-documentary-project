import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LoopingYouTube from './LoopingYouTube'
import Reveal from './Reveal'
import YouTubeEmbed from './YouTubeEmbed'
import {
  BRAND,
  DOCUMENTARY_STYLES,
  MEDIA,
  PHONE_FILM_FOCUS,
  WHAT_WE_OFFER,
  YOUTUBE,
} from '../data/content'

type Style = (typeof DOCUMENTARY_STYLES)[number]

/**
 * The staircase.
 *
 * The cards are not moved: they are uncovered. Each one is revealed upward
 * from its own bottom edge, which stays where it is, so what climbs is the
 * top edge. Reveal the second a beat after the first and the third a beat
 * after that, and the three top edges make a flight of steps while the three
 * bottoms stay in a line, which is exactly what the reference does.
 *
 * It matters that this is clip-path and not a transform. Scaling a card up
 * from its bottom edge would squash the picture inside it and then let it
 * out again; clipping leaves the film at full size throughout and simply
 * shows more of it.
 *
 * While all three are revealing, consecutive top edges sit a card-height x
 * STEP / GLIDE apart: a quarter of the card, which is the step depth in the
 * reference. Near-linear easing, because the spacing is the difference
 * between two points on the same curve and a sharp ease would collapse it.
 */
const GLIDE = 1000
const STEP = 250
const CLIMB = 'cubic-bezier(0.28, 0.3, 0.45, 1)'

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
  // Whether the film should be running and audible right now, by scroll
  // position alone.
  const wantPlaying = useRef(true)
  // Set once someone presses the control. From then on scrolling no longer
  // starts the film again: a person who stopped it meant it.
  const stoppedByHand = useRef(false)
  const [paused, setPaused] = useState(false)
  // The scroll handler is registered once and cannot see state, so the open
  // dialog is mirrored into a ref for it.
  // Sound is only asked for once a gesture has granted it. Asking sooner
  // does not merely fail: a browser handed an unmute it has not authorised
  // pauses the video, so reaching for sound on load stops the film starting
  // at all.
  const soundAllowed = useRef(false)
  const [soundOn, setSoundOn] = useState(false)
  // What the visitor last asked for. applyState runs from scroll handlers,
  // which cannot see React state, so the answer lives in a ref as well.
  const soundWanted = useRef(false)
  // When sound was granted. The click that grants it must not also pause the
  // film: the page-wide listener fires on pointerdown, before the click, so
  // by the time the stage sees it the sound is already on and the tap would
  // read as the second press.
  const grantedAt = useRef(0)
  const dialogOpen = useRef(false)
  const [open, setOpen] = useState<Style | null>(null)
  dialogOpen.current = open !== null
  const cardsRef = useRef<HTMLUListElement>(null)
  const [shown, setShown] = useState(false)
  // Inline styles beat a motion-reduce class, so the preference is read here
  // and the whole animation is dropped rather than overridden.
  const [still] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )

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

        // The film belongs to the stage, and the stage is three screens: the
        // hero, the three ways of making one, and what we do. Past all of
        // them it is behind you, so it stops rather than merely going quiet.
        // A hidden player carrying on for another four screens is both a
        // noise risk and a waste of a laptop battery.
        // Opening a dialog locks the body's scroll, which fires a scroll
        // event of its own. Without the dialog check that event would start
        // the hero again underneath the film someone just opened.
        const shouldPlay =
          y < vh * 2.9 && !stoppedByHand.current && !dialogOpen.current
        if (shouldPlay !== wantPlaying.current) {
          wantPlaying.current = shouldPlay
          applyState()
        }
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  /**
   * Start the film with sound if the browser will have it.
   *
   * It will usually not. Chrome, Safari and Firefox all refuse to autoplay
   * audio until the visitor has interacted with the page, and an unmuted
   * autoplay simply does not start. So it begins muted, which always works,
   * and asks for sound immediately after. Where that is refused the first
   * click, tap or key anywhere on the page unmutes it instead, which is the
   * gesture the browsers are waiting for.
   */
  /**
   * Start the film, muted, which every browser allows.
   *
   * Sound comes with the first click, tap or key anywhere on the page. That
   * is the gesture Chrome, Safari and Firefox are waiting for, and until it
   * arrives an unmute is worse than useless: the browser answers it by
   * pausing the video.
   */
  function startSound(player: any) {
    applyState()

    const drop = () => {
      window.removeEventListener('pointerdown', give)
      window.removeEventListener('keydown', give)
      window.removeEventListener('touchstart', give)
    }
    const give = (e: Event) => {
      // Sound has already been settled, by this listener or by the control.
      // Turning it back on here would undo someone who has just turned it
      // off, so the listener's work is done either way.
      if (soundAllowed.current) {
        drop()
        return
      }
      // Pressing the film's own controls is not a cue to start it. Without
      // this the pointerdown fires first and the film plays for the instant
      // before the click stops it again.
      const el = e.target as Element | null
      if (el?.closest?.('[data-film-control]')) return
      grantSound()
      drop()
    }
    window.addEventListener('pointerdown', give)
    window.addEventListener('keydown', give)
    window.addEventListener('touchstart', give)
    void player
  }

  // A card's film is playing in front of the hero, so the hero stops. It
  // picks up again when the dialog closes, unless it was stopped by hand.
  useEffect(() => {
    const shouldPlay = !open && !stoppedByHand.current
    if (shouldPlay === wantPlaying.current) return
    wantPlaying.current = shouldPlay
    applyState()
    // applyState reads refs, so it does not need to be a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function togglePause() {
    const next = !paused
    setPaused(next)
    stoppedByHand.current = next
    wantPlaying.current = !next
    applyState()
  }

  /**
   * Turn the sound on, now that a gesture has made it legal.
   *
   * Called from the page-wide listener and from the hero's own cue. Both
   * routes are a real click, tap or key, which is the only thing a browser
   * accepts; there is no way to reach this on a timer.
   */
  function grantSound() {
    soundAllowed.current = true
    soundWanted.current = true
    grantedAt.current = Date.now()
    setSoundOn(true)
    if (wantPlaying.current && !stoppedByHand.current) applyState()
  }

  /**
   * Turn the sound on, or back off.
   *
   * It used to be one-way: the cue granted sound and then left, so there was
   * no way to make the film quiet again short of pausing it.
   */
  function toggleSound() {
    if (!soundOn) {
      grantSound()
      return
    }
    soundWanted.current = false
    setSoundOn(false)
    try {
      playerRef.current?.mute()
    } catch {
      // Player gone. Nothing to quieten.
    }
  }

  /**
   * A press on the film itself stops it, which is what a film invites.
   *
   * Presses on the words, the link and the two controls are left alone, and
   * the press that brings the sound on does not also stop the film.
   */
  function pressStage(e: React.MouseEvent) {
    const el = e.target as Element | null
    if (el?.closest?.('a, button')) return
    // The press that brought the sound on does not also stop the film. Spent
    // once used, so the very next press works however quickly it follows.
    if (Date.now() - grantedAt.current < 700) {
      grantedAt.current = 0
      return
    }
    togglePause()
  }

  function applyState() {
    const yt = playerRef.current
    if (!yt) return
    try {
      if (wantPlaying.current) {
        if (soundWanted.current) {
          yt.unMute()
          yt.setVolume(100)
        } else {
          yt.mute()
        }
        yt.playVideo()
      } else {
        // Muted as well as paused. Silence is the part that matters, and a
        // paused player can be resumed in ways we did not ask for.
        yt.mute()
        yt.pauseVideo()
      }
    } catch {
      // Player torn down mid-scroll. Nothing to set.
    }
  }

  return (
    <div className="relative bg-ink">
      {/* The pinned film. aria-hidden because it carries no information that
          is not also in the text over it. */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Rembert's film, silent and looping. */}
        <LoopingYouTube
          id={YOUTUBE.homeHero}
          controlRef={playerRef}
          onReady={startSound}
          phoneFocus={PHONE_FILM_FOCUS.homeHero}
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
        <section
          onClick={pressStage}
          className="relative flex h-screen flex-col items-center justify-end px-6 pb-28 text-center text-cream"
        >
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

          {/* The two controls the film has, as a pair in the corners.

              No browser will start a film with its sound on: Chrome, Safari
              and Firefox all want a click, tap or key first, and an unmute
              before that makes the browser pause the film instead. So it
              runs silent and the left control says so. Pressing it is itself
              that gesture, as is any other press on the page.

              It stays once the sound is on, reading "Sound off": one-way, it
              left as soon as it was pressed, and there was then no way to
              make the film quiet again short of stopping it. */}
          <button
            type="button"
            onClick={toggleSound}
            data-film-control
            aria-label={soundOn ? 'Turn the sound off' : 'Turn the sound on'}
            className={`group absolute bottom-7 left-6 flex items-center gap-3 border border-cream/35 bg-ink/35 px-4 py-2.5 text-[0.8rem] uppercase tracking-[0.2em] text-cream backdrop-blur-sm transition-colors hover:border-cream hover:bg-ink/55 sm:bottom-8 sm:left-8 ${
              soundOn ? '' : 'sound-cue'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-5 w-5 shrink-0 fill-none stroke-current"
              strokeWidth="1.6"
            >
              <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" strokeLinejoin="round" />
              {soundOn ? (
                <>
                  <path d="M16 9.2a4 4 0 0 1 0 5.6" strokeLinecap="round" />
                  <path d="M18.6 6.6a7.6 7.6 0 0 1 0 10.8" strokeLinecap="round" className="opacity-70" />
                </>
              ) : (
                <path d="M16.5 9.5l5 5m0-5l-5 5" strokeLinecap="round" />
              )}
            </svg>
            {soundOn ? 'Sound off' : 'Sound on'}
          </button>

          {/* The film is wallpaper, and wallpaper you cannot stop is a
              nuisance. It stays stopped: scrolling away and back will not
              start it again once this has been pressed. */}
          <button
            type="button"
            onClick={togglePause}
            data-film-control
            aria-label={paused ? 'Play the film' : 'Pause the film'}
            className="absolute bottom-7 right-6 flex items-center gap-3 border border-cream/35 bg-ink/35 px-4 py-2.5 text-[0.8rem] uppercase tracking-[0.2em] text-cream backdrop-blur-sm transition-colors hover:border-cream hover:bg-ink/55 sm:bottom-8 sm:right-8"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0 fill-current">
              {paused ? (
                <path d="M8 5v14l11-7z" />
              ) : (
                <>
                  <rect x="7" y="5" width="3.5" height="14" rx="0.5" />
                  <rect x="13.5" y="5" width="3.5" height="14" rx="0.5" />
                </>
              )}
            </svg>
            {paused ? 'Play' : 'Pause'}
          </button>

        </section>

        {/* Screen two: the same film still running, darker, with the four
            ways a documentary can be made laid over it. Nothing else: the
            heading and the paragraph that used to sit here have moved down
            to the cream, where they are read rather than squinted at. */}
        <section className="flex min-h-screen flex-col justify-center px-4 py-28 text-cream sm:px-6">
          {/* 85% of the window, which is the share of the page Rolex gives
              these, rather than a fixed column. */}
          <div className="mx-auto w-full max-w-[1700px] sm:w-[85%]">
            {/* Three tall cards, barely apart, arriving one after another
                as the row comes into view. The delay is per card but the
                trigger is one observer on the whole row, so they always
                arrive in order, left to right, however fast you scroll.

                Each plays its own example clip, silent and looping, which is
                what these clips were cut for. */}
            <ul ref={cardsRef} className="grid gap-2 sm:grid-cols-3">
              {DOCUMENTARY_STYLES.map((style, i) => (
                <li
                  key={style.id}
                  style={
                    still
                      ? undefined
                      : {
                          // inset(top right bottom left): 100% from the top
                          // hides it entirely, 0 shows all of it, and the
                          // bottom edge never moves.
                          clipPath: shown ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)',
                          transition: `clip-path ${GLIDE}ms ${CLIMB} ${i * STEP}ms`,
                        }
                  }
                >
                  <StyleCard style={style} onOpen={() => setOpen(style)} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Screen three: what we do, still over Rembert's film. It used to
            sit below the stage on cream; keeping it here means the film
            carries all the way to Edward's, and the words arrive the same
            way his do. */}
        <section className="flex min-h-screen items-center justify-center px-6 py-28">
          <div className="mx-auto max-w-3xl text-cream">
            <Reveal from="bottom">
              <h2 className="text-center font-serif text-3xl sm:text-4xl">
                A documentary for your family viewing
              </h2>
            </Reveal>
            <Reveal from="bottom" delay={350}>
              <p className="mx-auto mt-8 max-w-[62ch] text-left font-serif text-xl leading-relaxed text-cream/90">
                {WHAT_WE_OFFER}
              </p>
            </Reveal>
          </div>
        </section>
      </div>

      {open && <StyleDialog style={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/**
 * What a card opens: a finished film shot in that style, large, with the
 * description and the one thing to do next.
 *
 * Not the looping teaser from the card. The teaser is six silent seconds cut
 * to sit in a frame; someone who clicks wants to see what they would actually
 * be given.
 */
function StyleDialog({ style, onClose }: { style: Style; onClose: () => void }) {
  const film = 'exampleYouTube' in style ? style.exampleYouTube : ''
  // Read off the union rather than narrowed out of it: no style carries
  // exampleVideo today, so `'exampleVideo' in style` narrows to nothing and
  // the value types as {}. This keeps working when one does.
  const localFilm = (style as { exampleVideo?: string }).exampleVideo ?? ''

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

        {localFilm ? (
          // Not muted and not autoplaying: someone who clicked a card and
          // waited for a dialog has asked to watch this, and the whole point
          // of the style is the voice over the photographs.
          <video
            src={localFilm}
            controls
            autoPlay
            playsInline
            preload="auto"
            className="w-full bg-ink"
          />
        ) : (
          <YouTubeEmbed
            id={film}
            title={`A film in the ${style.name} style`}
            placeholder="Example film"
            eager
          />
        )}

        <h3 className="mt-8 font-serif text-2xl sm:text-3xl">{style.name}</h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-cream/75">{style.copy}</p>

        <Link
          to="/#book-consult"
          onClick={onClose}
          className="mt-8 inline-block border-b border-cream/50 pb-1 text-[0.7rem] uppercase tracking-[0.25em] transition-colors hover:border-cream"
        >
          Book a consult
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
        className="absolute inset-0 h-full w-full object-cover"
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
      className="absolute inset-0 h-full w-full object-cover brightness-[0.85] transition-all duration-700 ease-out group-hover:scale-105 group-hover:brightness-105 motion-reduce:transition-none"
    />
  )
}

/** One card: the clip, and its name arriving over the picture on hover. */
function StyleCard({ style, onOpen }: { style: Style; onOpen: () => void }) {
  const inner = (
    <>
      <StyleClip
        src={MEDIA[style.videoKey as keyof typeof MEDIA] as string}
        poster={style.image}
        focus={style.focus}
      />
      {/* Where there is a pointer, the scrim and the words are held back
          until hover, so at rest the card is only the film. A touch screen
          has no hover and so no way to ask: there the words simply stay, or
          the card is a clip with no name on it that gives no sign it opens.
          (hover: none) is the device asking, not the width: a laptop with a
          touch screen still hovers, and a phone held sideways still does
          not. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100"
      />
      {/* A play mark, so a silent looping clip reads as a film to open
          rather than as decoration. Faint at rest; it fills a little under a
          pointer, and on a touch screen it simply stays, next to the words
          that are already permanent there. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream/70 bg-ink/20 opacity-80 transition-all duration-500 group-hover:bg-cream/15 group-hover:opacity-100"
      >
        <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-cream" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>

      <span className="absolute inset-x-0 bottom-0 block p-6 text-center text-cream">
        {/* The label and the name arrive on hover. They keep their space at
            rest, invisible, so nothing jumps when they appear. */}
        <span className="block translate-y-3 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
          <span className="block text-[0.65rem] uppercase tracking-[0.22em] text-cream/70">
            {style.label}
          </span>
          <span className="mt-2 block font-serif text-xl leading-tight sm:text-2xl">
            {style.name}
          </span>

          {/* Only where tapping is the way in. On a pointer device the
              cursor and the hover already say the card is live, and the
              line would be clutter. */}
          <span className="mt-3 block text-[0.6rem] uppercase tracking-[0.2em] text-cream/65 [@media(hover:hover)]:hidden">
            Tap to view
          </span>
        </span>
      </span>
    </>
  )

  const shell =
    'group relative block aspect-[3/5] w-full overflow-hidden text-left'

  // A card that navigates is a link; a card that opens a film is a button.
  if ('exampleHref' in style && style.exampleHref) {
    return (
      <Link to={style.exampleHref} className={shell} aria-label={style.name}>
        {inner}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onOpen} aria-label={style.name} className={shell}>
      {inner}
    </button>
  )
}
