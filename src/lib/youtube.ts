declare global {
  interface Window {
    YT?: any
    onYouTubeIframeAPIReady?: () => void
  }
}

/** Loads YouTube's player script once, however many callers ask for it. */
export function loadIframeApi(): Promise<void> {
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
export function dropCaptions(player: any) {
  try {
    player.unloadModule('captions')
    player.unloadModule('cc')
    player.setOption?.('captions', 'track', {})
  } catch {
    // Player is gone or not ready. Nothing to turn off.
  }
}
