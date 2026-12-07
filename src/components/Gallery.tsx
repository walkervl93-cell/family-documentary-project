import { useEffect, useState } from 'react'

/**
 * The photographs as one full-width band: panels edge to edge, one of them
 * open and the rest held as narrow slivers.
 *
 * It replaces a marquee that slid the whole strip past at a constant speed.
 * A marquee says inventory; this says look at this one. The open panel takes
 * its share of the row through flex-grow, so the band keeps one height and
 * nothing around it moves while the share changes.
 *
 * A panel opens as the pointer reaches it, and stays open once the pointer
 * leaves, so the band always has one photograph showing rather than
 * collapsing to stripes the moment you look away. Nothing cycles on its own.
 *
 * Keyboard focus opens one too, which is the same gesture for anyone not
 * using a pointer, and a click still works for a touch screen that reports
 * itself as having hover.
 */
export default function Gallery({ images }: { images: string[] }) {
  // A photo that 404s would otherwise hold a sliver of nothing in the row.
  const [broken, setBroken] = useState<Record<string, true>>({})
  const shown = images.filter((src) => !broken[src])

  const [active, setActive] = useState(0)
  const count = shown.length

  // A photograph dropping out can leave the active index past the end.
  useEffect(() => {
    if (active >= count && count > 0) setActive(0)
  }, [active, count])

  if (count === 0) return null

  return (
    <>
      {/* Wide screens: the band. */}
      <div className="hidden h-[70vh] max-h-[760px] min-h-[380px] w-full sm:flex">
        {shown.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Photograph ${i + 1} of ${count}`}
            aria-pressed={i === active}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            // 6 against 1: the open panel takes a bit over a third of a row
            // of eleven, about half a row of seven, which is the proportion
            // that leaves the slivers wide enough to read as pictures.
            style={{ flexGrow: i === active ? 6 : 1 }}
            className="group relative h-full basis-0 overflow-hidden bg-ink transition-[flex-grow] duration-700 ease-out motion-reduce:transition-none"
          >
            <img
              src={src}
              alt=""
              loading={i < 4 ? 'eager' : 'lazy'}
              onError={() => setBroken((prev) => ({ ...prev, [src]: true }))}
              // The open one is contained, not covered: these are family
              // photographs of every shape, and filling a panel taller than
              // the picture takes the tops of people's heads off. Contained,
              // the whole frame is there whatever its proportions, with ink
              // at the sides where it does not reach.
              //
              // The slivers stay covered. A contained photograph in a 90px
              // column would be a postage stamp floating in black.
              className={`absolute inset-0 h-full w-full transition-[filter] duration-700 ${
                i === active
                  ? 'object-contain brightness-100'
                  : 'object-cover brightness-[0.72] group-hover:brightness-90'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Phones: no hover to open anything, and a sliver would be a stripe.
          One photograph at a time, swiped. */}
      <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:hidden">
        {shown.map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            loading="lazy"
            onError={() => setBroken((prev) => ({ ...prev, [src]: true }))}
            className="h-[60vh] w-[82%] flex-none snap-center object-cover"
          />
        ))}
      </div>
    </>
  )
}
