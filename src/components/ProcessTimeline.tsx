import { useEffect, useRef, useState } from 'react'

interface Step {
  step: string
  copy: string
}

/**
 * The process as a vertical timeline: one continuous rule down the centre,
 * step number to its left, name to its right, and the detail arriving to the
 * left of the number when a step is active.
 *
 * The rule is drawn once by the list rather than in slices per row, which is
 * what lets it sit exactly on the centre line: the two halves of each row are
 * equal columns, so their boundary is the middle of the container whatever
 * the content does.
 *
 * The expansion is a 0fr to 1fr grid row, not a height, because height cannot
 * be transitioned from auto. The row genuinely grows, which is the point: the
 * steps above and below are pushed along the line to make room rather than a
 * card floating over them.
 *
 * The first step opens itself as the list comes into view. That is what
 * replaced the "hover to read more" line: showing one open is a better
 * explanation of a list that opens than a sentence saying so, and it means
 * a touch screen, where there is no hover at all, is not left looking at
 * eight names and no way in. Pointing at any step takes over from there, and
 * once someone has, the list does not snatch it back.
 *
 * Set in ink on the page's own ground. It used to be cream over a darkened
 * photograph, and the glow that marked the active step went with it: a glow
 * is light spilling off bright type on a dark field, and on cream there is
 * nothing for it to spill onto. Size and weight carry the emphasis instead.
 */
export default function ProcessTimeline({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState<number | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  // Set the moment anyone points at a step. After that the list has been
  // taken over and the opening flourish must not fire again over the top.
  const touched = useRef(false)

  useEffect(() => {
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
  }, [])

  function choose(i: number | null) {
    touched.current = true
    setActive(i)
  }

  return (
    <ol ref={listRef} className="relative mx-auto w-full max-w-5xl">
      {/* One rule for the whole list, on the column boundary. */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-ink/20"
      />

      {steps.map((s, i) => {
        const on = active === i
        return (
          <li
            key={s.step}
            onMouseEnter={() => choose(i)}
            onMouseLeave={() => choose(active === i ? null : active)}
            onFocus={() => choose(i)}
            onBlur={() => choose(active === i ? null : active)}
            onClick={() => choose(active === i ? null : i)}
            className="relative grid cursor-pointer grid-cols-2 items-center"
            tabIndex={0}
            aria-expanded={on}
          >
            {/* Left half: the detail, then the number hard against the rule. */}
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
                className={`shrink-0 py-2.5 text-base tabular-nums transition-all duration-500 ${
                  on
                    ? 'text-navy'
                    : 'text-ink/35'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>

            {/* Right half: the name. */}
            <h2
              className={`origin-left py-2.5 pl-6 font-serif leading-tight transition-all duration-500 ease-out motion-reduce:transition-none sm:pl-8 ${
                on
                  ? 'text-4xl text-ink sm:text-5xl'
                  : 'text-2xl text-ink/55 sm:text-3xl'
              }`}
            >
              {s.step}
            </h2>
          </li>
        )
      })}
    </ol>
  )
}
