import { useEffect, useRef, useState } from 'react'
import MediaPlaceholder from './MediaPlaceholder'
import { loadIframeApi } from '../lib/youtube'

/**
 * A YouTube player sized to its container.
 *
 * Pass the video id, not the whole URL. An empty id renders the placeholder
 * instead, so the page can be built and shipped before the videos exist.
 *
 * By default this renders a facade: the video's own still with our play
 * button over it, and the real player is only created once someone clicks.
 * Two reasons. It keeps about a megabyte of player script out of the initial
 * page load, which is most of the delay before anything appears. And YouTube
 * no longer honours modestbranding, so its title bar and "Watch on YouTube"
 * overlay cannot be turned off on a live player; with a facade they are
 * simply not there until the viewer has chosen to watch.
 *
 * On autoplay with sound: browsers refuse it. Chrome, Safari and Firefox all
 * block an unmuted video from starting on its own, and YouTube's player
 * enforces the same rule, so autoplay without mute does not start at all.
 *
 * `autoplayInView` is the answer to that refusal, and to the two taps a
 * facade costs on a phone: the first builds the player, the second starts it,
 * because the tap that created a cross-origin player does not carry through
 * into it. Instead the film starts itself, silent, as it comes into view and
 * stops when it leaves; one tap on the cue underneath turns the sound on. A
 * film paused by hand stays paused — scrolling away and back will not start
 * it again.
 *
 * On levels: pass `volume` for a film that is mastered louder than the rest
 * of the site. A plain embed has no volume control of any kind — the level is
 * whatever is baked into the upload, played at whatever the viewer's YouTube
 * player was last set to — so asking for one swaps the bare iframe for a real
 * player and sets the level on it. YouTube's own controls stay, so a viewer
 * can still take it back up.
 *
 * Never loop an unlisted video through the URL. Looping that way needs
 * `playlist=ID`, YouTube will not serve an unlisted video through a playlist,
 * and the embed answers "This video is unavailable" while the same id plays
 * fine elsewhere. Splash.tsx loops through the player API instead.
 */
export default function YouTubeEmbed({
  id,
  title,
  className = 'aspect-video w-full',
  autoplay = false,
  autoplayInView = false,
  controls = true,
  eager = false,
  placeholder = 'YouTube video',
  volume,
}: {
  id: string
  title: string
  className?: string
  /** Skips the facade and starts muted playback straight away. */
  autoplay?: boolean
  /**
   * Starts the film silently when it scrolls into view and pauses it when it
   * leaves, with a cue underneath to turn the sound on.
   */
  autoplayInView?: boolean
  controls?: boolean
  /** Above the fold: fetch immediately rather than waiting for the viewport. */
  eager?: boolean
  placeholder?: string
  /**
   * Playback level, 0-100, for a film mastered hotter than the others. Left
   * unset the viewer's own YouTube level is used, as on any embed.
   */
  volume?: number
}) {
  const [playing, setPlaying] = useState(autoplay || autoplayInView)
  // maxresdefault does not exist for every upload, so fall back to hqdefault.
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`)
  const [noThumb, setNoThumb] = useState(false)
  const [soundOn, setSoundOn] = useState(false)

  // When YouTube holds no still for an id at all, it does not 404: it answers
  // 200 with its grey play-button placeholder, 120x90, which object-cover then
  // blows up into a grey slab across the section. onError never fires, so the
  // size is the only tell. A still that small is never a real frame.
  function checkRealFrame(e: React.SyntheticEvent<HTMLImageElement>) {
    if (e.currentTarget.naturalWidth > 160) return
    if (thumb.includes('maxresdefault')) {
      setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)
      return
    }
    // hqdefault is a placeholder too: the video is private, still processing
    // or gone. Our own labelled card is better than YouTube's grey one.
    setNoThumb(true)
  }

  // A real player is only built when something needs to reach into it: a set
  // level, or playback tied to the viewport. The player replaces this div
  // with its own iframe, so the sizing lives on the wrapper around it.
  const frameRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)
  const inView = useRef(false)
  // Someone who stops a film means it. Scrolling away and back is not a
  // request to start it again.
  const heldByHand = useRef(false)
  const level = volume
  const usePlayer = level !== undefined || autoplayInView

  useEffect(() => {
    if (!usePlayer || !playing || !id || !hostRef.current) return
    let cancelled = false

    loadIframeApi().then(() => {
      if (cancelled || !hostRef.current) return
      playerRef.current = new window.YT.Player(hostRef.current, {
        videoId: id,
        playerVars: {
          autoplay: 1,
          // Muted is the only way a film may start on its own. Where the
          // viewer pressed play themselves, that press is the permission and
          // the sound can come on at once.
          mute: autoplayInView ? 1 : 0,
          controls: controls ? 1 : 0,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: (e: any) => {
            try {
              if (!autoplayInView) {
                e.target.unMute()
                if (level !== undefined) e.target.setVolume(level)
                e.target.playVideo()
                return
              }
              e.target.mute()
              // Out of view already: wait to be scrolled to.
              if (inView.current) e.target.playVideo()
            } catch {
              // Player torn down before it was ready. Nothing to set.
            }
          },
          onStateChange: (e: any) => {
            if (!autoplayInView) return
            // 2 is PAUSED, 1 is PLAYING. A pause while the film is on screen
            // came from the viewer; one off screen came from us.
            if (e.data === 2 && inView.current) heldByHand.current = true
            if (e.data === 1) heldByHand.current = false
          },
        },
      })
    })

    return () => {
      cancelled = true
      playerRef.current?.destroy?.()
      playerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, playing, level, usePlayer, autoplayInView])

  useEffect(() => {
    if (!autoplayInView || !frameRef.current) return
    const io = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting
        const yt = playerRef.current
        if (!yt) return
        try {
          if (entry.isIntersecting) {
            if (!heldByHand.current) yt.playVideo()
          } else {
            yt.pauseVideo()
          }
        } catch {
          // Player not ready yet; onReady checks inView itself.
        }
      },
      // A third on screen is enough to be worth playing, and means the film
      // does not stop the moment the top edge slips away.
      { threshold: 0.33 },
    )
    io.observe(frameRef.current)
    return () => io.disconnect()
  }, [autoplayInView])

  function turnSoundOn() {
    const yt = playerRef.current
    setSoundOn(true)
    if (!yt) return
    try {
      yt.unMute()
      yt.setVolume(level ?? 100)
      yt.playVideo()
    } catch {
      // Player gone. Nothing to unmute.
    }
  }

  if (!id) return <MediaPlaceholder label={placeholder} className={className} />

  if (!playing) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={`Play ${title}`}
        className={`${className} group relative overflow-hidden bg-ink`}
      >
        {!noThumb && (
          <img
            src={thumb}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            onLoad={checkRealFrame}
            onError={() => {
              if (thumb.includes('maxresdefault')) {
                setThumb(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)
              } else {
                setNoThumb(true)
              }
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <span className="absolute inset-0 bg-ink/25 transition-colors group-hover:bg-ink/10" />
        {/* A hairline ring and a thin mark, not a filled disc. A solid
            navy circle on a film still is the one thing left on the site
            that looks like a widget rather than a film. */}
        <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream/70 transition-colors duration-500 group-hover:border-cream group-hover:bg-cream/10">
          <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-cream" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </button>
    )
  }

  if (usePlayer) {
    return (
      <div className="w-full">
        <div ref={frameRef} className={`${className} overflow-hidden bg-ink`}>
          <div ref={hostRef} className="h-full w-full" />
        </div>

        {/* Under the frame, not over it: an overlay here would sit on top of
            YouTube's own controls, which are the viewer's way back to the
            film. It goes once the sound is on. */}
        {autoplayInView && !soundOn && (
          <button
            type="button"
            onClick={turnSoundOn}
            aria-label="Turn the sound on"
            className="group mt-3 flex items-center gap-2.5 border-b border-ink/25 pb-1 text-[0.65rem] uppercase tracking-[0.22em] text-ink/60 transition-colors hover:border-ink/60 hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
              strokeWidth="1.6"
            >
              <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" strokeLinejoin="round" />
              <path d="M16 9.2a4 4 0 0 1 0 5.6" strokeLinecap="round" className="opacity-70" />
              <path
                d="M18.6 6.6a7.6 7.6 0 0 1 0 10.8"
                strokeLinecap="round"
                className="opacity-0 transition-opacity duration-500 group-hover:opacity-70"
              />
            </svg>
            Sound on
          </button>
        )}
      </div>
    )
  }

  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
    iv_load_policy: '3',
    controls: controls ? '1' : '0',
    // Only reached once the viewer has pressed play, which is also the user
    // gesture that lets playback start at all.
    autoplay: '1',
  })
  if (autoplay) params.set('mute', '1')

  return (
    <iframe
      className={`${className} border-0`}
      src={`https://www.youtube.com/embed/${id}?${params}`}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      loading={eager ? 'eager' : 'lazy'}
    />
  )
}
