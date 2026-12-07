import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    YT?: any
    onYouTubeIframeAPIReady?: () => void
  }
}

/** Loads YouTube's player script once, however many callers ask for it. */
function loadIframeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve()
  return new Promise((resolve) => {
    if (!document.getElementById('yt-iframe-api')) {
      const tag = document.createElement('script')
      tag.id = 'yt-iframe-api'
      tag.src = 'https://www.youtube.com/iframe_api'
      document.head.appendChild(tag)
    }
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve()
    }
  })
}

/**
 * Turns the caption track off and keeps it off.
 *
 * Both names are tried because the player uses 'cc' for its old Flash-era
 * module and 'captions' for the HTML5 one, and which one is live depends on
 * the player build you get. Calling it for a module that is not there is
 * harmless, and the whole thing is wrapped because an unloadModule on a
 * player mid-teardown throws.
 */
function dropCaptions(player: any) {
  try {
    player.unloadModule('captions')
    player.unloadModule('cc')
    player.setOption?.('captions', 'track', {})
  } catch {
    // Player is gone or not ready. Nothing to turn off.
  }
}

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
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)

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

  return (
    <div
      aria-hidden="true"
      style={{ transform: `translate(-50%, -50%) scale(${zoom})` }}
      className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full"
    >
      <div ref={hostRef} className="h-full w-full" />
    </div>
  )
}
