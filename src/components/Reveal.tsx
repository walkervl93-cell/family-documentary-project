import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * Fades something in as it arrives, from above or from below.
 *
 * Deliberately short travel. The movement is only there to give the fade a
 * direction; what should be noticed is the thing appearing, not the thing
 * sliding. Anything much further reads as a slide.
 *
 * It runs both ways, like everything else on the site that moves: in on the
 * way down, back out on the way up. The observer fires once the element is a
 * fifth of the way up the window rather than the moment it crosses the fold,
 * so the fade happens where it will be seen.
 */
export default function Reveal({
  children,
  from = 'bottom',
  delay = 0,
  duration = 1200,
  distance = 32,
  className,
}: {
  children: ReactNode
  /** Which way it comes from. */
  from?: 'bottom' | 'top'
  delay?: number
  duration?: number
  distance?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  // An inline style beats a motion-reduce class, so the preference is read
  // here and the animation is dropped rather than overridden.
  const [still] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const el = ref.current
    if (!el || still) return
    const io = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), {
      threshold: 0,
      rootMargin: '0px 0px -20% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [still])

  const offset = from === 'top' ? `0 -${distance}px` : `0 ${distance}px`

  return (
    <div
      ref={ref}
      className={className}
      style={
        still
          ? undefined
          : {
              opacity: shown ? 1 : 0,
              translate: shown ? '0 0' : offset,
              transition:
                `opacity ${duration}ms ease-out ${delay}ms,` +
                ` translate ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
            }
      }
    >
      {children}
    </div>
  )
}
