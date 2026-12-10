import { useEffect, useRef, useState } from 'react'

interface Step {
  step: string
  copy: string
}

/**
 * The process as a vertical timeline.
 *
 * Two shapes, because the two kinds of device ask for different things.
 *
 * With a pointer: one continuous rule down the centre, step number to its
 * left, name to its right, and the detail arriving to the left of the number
 * when a step is pointed at. The rule is drawn once by the list rather than
 * in slices per row, which is what lets it sit exactly on the centre line:
 * the two halves of each row are equal columns, so their boundary is the
 * middle of the container whatever the content does.
 *
 * On a phone that same shape gives two columns of about 160px, and a
 * paragraph set in one of them is a ribbon three or four words wide. So the
 * rule goes to the left edge and everything stacks to the right of it, with
 * the whole width of the screen to read across.
 *
 * And since there is no hover there, scrolling is what opens a step: the one
 * crossing the middle of the screen is the one being read, so that is the one
 * that opens and grows. It says where you are in the list without asking you
 * to tap eight times to find out.
 *
 * The expansion is a 0fr to 1fr grid row, not a height, because height cannot
 * be transitioned from auto. The row genuinely grows, which is the point: the
 * steps above and below are pushed along the line to make room rather than a
 * card floating over them.
 *
 * With a pointer the first step still opens itself as the list comes into
 * view — showing one open explains a list that opens better than a sentence
 * saying so — and pointing at any step takes over from there.
 *
 * Set in ink on the page's own ground. It used to be cream over a darkened
 * photograph, and the glow that marked the active step went with it: a glow
 * is light spilling off bright type on a dark field, and on cream there is
 * nothing for it to spill onto. Size and weight carry the emphasis instead.
 */
export default function ProcessTimeline({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState<number | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const itemsRef = useRef<(HTMLLIElement | null)[]>([])
  // Set the moment anyone points at a step. After that the list has been
  // taken over and the opening flourish must not fire again over the top.
  const touched = useRef(false)
  // The device, not the width: a laptop with a touch screen still hovers,
  // and a phone held sideways still does not.
  const [byScroll, setByScroll] = useState(false)

  useEffect(() => {
    setByScroll(window.matchMedia('(hover: none)').matches)
  }, [])

  useEffect(() => {
    if (byScroll) return
    const el = listRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !touched.current) setActive(0)
      },
      // A third of the way up the window, so the step opens where it will be
      // watched opening rather than down in the corner.
      { threshold: 0, rootMargin: '0px 0px -33% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [byScroll])

  useEffect(() => {
    if (!byScroll) return
    // A band across the middle of the screen. Whichever step is crossing it
    // is the one being read, so that is the one open.
    // The observer says when to look; which step is open is then settled by
    // measurement. Closed steps are short enough that several cross the band
    // at once, and simply taking the entries in the order they arrive puts
    // the list on the lowest of them rather than the one being read.
    const io = new IntersectionObserver(
      () => {
        const middle = window.innerHeight / 2
        let nearest = -1
        let best = Infinity
        itemsRef.current.forEach((el, i) => {
          if (!el) return
          const box = el.getBoundingClientRect()
          const away = Math.abs((box.top + box.bottom) / 2 - middle)
          if (away < best) {
            best = away
            nearest = i
          }
        })
        if (nearest !== -1) setActive(nearest)
      },
      { threshold: 0, rootMargin: '-45% 0px -45% 0px' },
    )
    for (const el of itemsRef.current) if (el) io.observe(el)
    return () => io.disconnect()
  }, [byScroll, steps.length])

  function choose(i: number | null) {
    // Scrolling is in charge on a touch screen; a stray tap must not pin the
    // list to a step the reader has already gone past.
    if (byScroll) return
    touched.current = true
    setActive(i)
  }

  return (
    <ol ref={listRef} className="relative mx-auto w-full max-w-5xl">
      {/* One rule for the whole list: at the left edge on a phone, on the
          column boundary once there are two columns. */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-3 top-0 w-px bg-ink/20 sm:left-1/2 sm:-translate-x-1/2"
      />

      {steps.map((s, i) => {
        const on = active === i
        return (
          <li
            key={s.step}
            ref={(el) => {
              itemsRef.current[i] = el
            }}
            onMouseEnter={() => choose(i)}
            onMouseLeave={() => choose(active === i ? null : active)}
            onFocus={() => choose(i)}
            onBlur={() => choose(active === i ? null : active)}
            onClick={() => choose(active === i ? null : i)}
            className="relative cursor-pointer"
            tabIndex={0}
            aria-expanded={on}
          >
            {/* Phone: everything to the right of the rule, stacked. */}
            <div className="py-5 pl-10 pr-1 sm:hidden">
              <span
                className={`block text-sm tabular-nums transition-colors duration-500 ${
                  on ? 'text-navy' : 'text-ink/35'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>

              <h2
                className={`mt-1 font-serif leading-tight transition-all duration-500 ease-out motion-reduce:transition-none ${
                  on ? 'text-3xl text-ink' : 'text-2xl text-ink/50'
                }`}
              >
                {s.step}
              </h2>

              <div
                className="grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
                style={{ gridTemplateRows: on ? '1fr' : '0fr' }}
              >
                <div className="overflow-hidden">
                  <p
                    className={`pt-3 font-serif text-lg leading-relaxed text-ink/75 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                      on ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {s.copy}
                  </p>
                </div>
              </div>
            </div>

            {/* Pointer sizes: the two columns either side of the centre rule,
                the detail opening to the left of the number. */}
            <div className="hidden grid-cols-2 items-center sm:grid">
              <div className="flex items-center justify-end gap-5 pr-6 sm:gap-8 sm:pr-8">
                <div
                  className="grid justify-items-end transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
                  style={{ gridTemplateRows: on ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <p
                      className={`max-w-md py-4 text-right font-serif text-lg leading-relaxed text-ink/75 transition-all duration-500 ease-out motion-reduce:transition-none ${
                        on ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
                      }`}
                    >
                      {s.copy}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 py-8 text-base tabular-nums transition-all duration-500 ${
                    on ? 'text-navy' : 'text-ink/35'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>

              <h2
                className={`origin-left py-2.5 pl-6 font-serif leading-tight transition-all duration-500 ease-out motion-reduce:transition-none sm:pl-8 ${
                  on ? 'text-4xl text-ink sm:text-5xl' : 'text-2xl text-ink/55 sm:text-3xl'
                }`}
              >
                {s.step}
              </h2>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
