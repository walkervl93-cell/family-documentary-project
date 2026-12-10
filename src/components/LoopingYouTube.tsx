import { useEffect, useRef, useState } from 'react'
import { dropCaptions, loadIframeApi } from '../lib/youtube'

/**
 * A YouTube video used as silent moving wallpaper: no controls, no chrome, no
 * sound, running forever.
 *
 * Two things are deliberate and both are worked around rather than configured.
 *
 * Looping goes through the player API, not `loop=1&playlist=ID`. That URL
 * trick builds an implicit playlist, and YouTube will not serve an UNLISTED
 * video through a playlist: the embed answers "This video is unavailable"
 * while the same id plays fine elsewhere on the site. Seeking back to zero on
 * ENDED has no such restriction.
 *
 * The player is scaled well past its frame because YouTube no longer honours
 * modestbranding and anchors its title bar and "Watch on YouTube" button to
 * the player's own corners. Oversizing pushes that chrome off screen.
 * pointer-events-none keeps the whole thing unclickable, which also stops the
 * overlay appearing on hover.
 */
export default function LoopingYouTube({
  id,
  controlRef,
  onReady,
  zoom = 1.18,
  phoneFocus = 50,
}: {
  id: string
  /** Filled with the player once it is ready, for a sound toggle outside. */
  controlRef?: { current: any }
  /** Called with the player once it is ready. */
  onReady?: (player: any) => void
  /**
   * How far past the frame to oversize the player, purely to push YouTube's
   * chrome out of sight. Every bit above 1 is also crop, so keep it as near
   * to 1 as still hides the title bar.
   */
  zoom?: number
  /**
   * Where along the picture the phone's window sits, 0 to 100: 0 holds the
   * left edge, 50 the middle, 100 the right. Only a phone can use it — on a
   * wider screen the frame does not overflow, so there is nothing to aim.
   */
  phoneFocus?: number
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)
  // Only ever set while running `npm run dev`. import.meta.env.DEV is a
  // literal false in a built bundle, so everything below that depends on it
  // is dropped at build time and no visitor can reach it.
  const [aim, setAim] = useState(phoneFocus)

  useEffect(() => {
    if (!id || !hostRef.current) return
    let cancelled = false

    loadIframeApi().then(() => {
      if (cancelled || !hostRef.current) return
      playerRef.current = new window.YT.Player(hostRef.current, {
        videoId: id,
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
          fs: 0,
          // Off by request, and honoured inconsistently: a viewer who has
          // captions switched on in their own YouTube settings gets them
          // anyway. unloadModule below is what actually does it.
          cc_load_policy: 0,
        },
        events: {
          onReady: (e: any) => {
            e.target.mute()
            e.target.playVideo()
            dropCaptions(e.target)
            if (controlRef) controlRef.current = e.target
            onReady?.(e.target)
          },
          onStateChange: (e: any) => {
            // 0 is ENDED. Restarting here is what replaces loop=1.
            if (e.data === 0) e.target.seekTo(0, true)
            // The captions module is reloaded when playback (re)starts, so
            // dropping it once on ready is not enough.
            if (e.data === 1 || e.data === 0) dropCaptions(e.target)
          },
        },
      })
    })

    return () => {
      cancelled = true
      playerRef.current?.destroy?.()
      playerRef.current = null
      if (controlRef) controlRef.current = null
    }
    // controlRef and onReady are deliberately left out: re-running on them
    // would tear the player down and rebuild it on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const frame = (
    <div
      aria-hidden="true"
      style={
        {
          '--film-zoom': zoom,
          '--film-focus': import.meta.env.DEV ? aim : phoneFocus,
        } as React.CSSProperties
      }
      className="film-frame pointer-events-none absolute left-1/2 top-[27%] h-[56.25vw] min-h-[52vh] w-[92.5vh] min-w-full sm:top-1/2 sm:min-h-full sm:w-[177.78vh]"
    >
      <div ref={hostRef} className="h-full w-full" />
    </div>
  )

  if (!import.meta.env.DEV) return frame

  // A development-only aim, on the phone layout only. Drag it until the
  // face sits where you want it, read the number, and put that number into
  // PHONE_FILM_FOCUS. None of this reaches the built site: import.meta.env.DEV
  // is a literal false there, so the whole block is dropped at build time.
  return (
    <>
      {frame}
      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-3 bg-ink/90 px-4 py-3 text-cream sm:hidden">
        <span className="shrink-0 text-[0.65rem] uppercase tracking-[0.2em] text-cream/60">
          aim
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={aim}
          onChange={(e) => setAim(Number(e.target.value))}
          className="h-6 w-full accent-cream"
          aria-label="Aim the film across the picture"
        />
        <span className="w-9 shrink-0 text-right font-mono text-sm tabular-nums">{aim}</span>
      </div>
    </>
  )
}
