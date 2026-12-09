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
  const [playing, setPlaying] = useState(autoplay)
  // maxresdefault does not exist for every upload, so fall back to hqdefault.
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`)
  const [noThumb, setNoThumb] = useState(false)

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

  // Only built when a level was asked for. The player replaces this div with
  // its own iframe, so the sizing lives on the wrapper around it.
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)
  const level = volume

  useEffect(() => {
    if (level === undefined || !playing || !id || !hostRef.current) return
    let cancelled = false

    loadIframeApi().then(() => {
      if (cancelled || !hostRef.current) return
      playerRef.current = new window.YT.Player(hostRef.current, {
        videoId: id,
        playerVars: {
          // Reached only after the viewer pressed play on the facade, which
          // is the gesture that lets a video start with its sound on.
          autoplay: 1,
          controls: controls ? 1 : 0,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: (e: any) => {
            try {
              e.target.unMute()
              e.target.setVolume(level)
              e.target.playVideo()
            } catch {
              // Player torn down before it was ready. Nothing to set.
            }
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
  }, [id, playing, level])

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

  if (level !== undefined) {
    return (
      <div className={`${className} overflow-hidden bg-ink`}>
        <div ref={hostRef} className="h-full w-full" />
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
