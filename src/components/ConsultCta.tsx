import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import ConsultBookingForm from './ConsultBookingForm'
import Reveal from './Reveal'
import { MEDIA } from '../data/content'
import type { BookingServiceType } from '../lib/database.types'

/**
 * The invitation, and the form it opens.
 *
 * On the page this is one line and nothing else. The form lives behind it, in
 * a dialog over a silent film, the same way the style cards on the home page
 * open their examples. A booking form sitting open on three pages is a lot of
 * furniture for something most visitors scroll past; a sentence is not.
 *
 * Opening also answers #book-consult, so the Book a Consult button in the
 * header puts the form in front of someone rather than scrolling them to it.
 */
export default function ConsultCta({
  serviceType = 'documentary',
  line = 'Click here to book a consult',
  sub,
  video = MEDIA.homeHeroVideo,
}: {
  serviceType?: BookingServiceType
  /** The big line. */
  line?: string
  /** A quieter sentence under it, if the page wants one. */
  sub?: string
  /** The film behind the dialog. Silent, and darkened almost to black. */
  video?: string
}) {
  const { hash, key } = useLocation()
  const [open, setOpen] = useState(false)

  // `key` changes on every navigation, so clicking Book a Consult a second
  // time from the same page re-opens the dialog instead of doing nothing
  // because the hash never changed.
  useEffect(() => {
    if (hash === '#book-consult') setOpen(true)
  }, [hash, key])

  return (
    <section id="book-consult" className="scroll-mt-28 px-6 py-24 text-center">
      {/* Falls in from above, slowly. The line under it follows. */}
      <Reveal from="top" duration={1500} distance={44}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group mx-auto block max-w-4xl font-serif text-4xl leading-tight text-ink transition-colors hover:text-navy sm:text-5xl md:text-6xl"
        >
          <span className="border-b-2 border-ink/20 pb-2 transition-colors group-hover:border-navy">
            {line}
          </span>
        </button>
      </Reveal>
      {sub && (
        <Reveal from="top" duration={1500} distance={44} delay={400}>
          <p className="mx-auto mt-8 max-w-xl text-ink/65">{sub}</p>
        </Reveal>
      )}

      {open && (
        <ConsultDialog
          serviceType={serviceType}
          video={video}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  )
}

function ConsultDialog({
  serviceType,
  video,
  onClose,
}: {
  serviceType: BookingServiceType
  video: string
  onClose: () => void
}) {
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
      aria-label="Book a consult"
      className="fixed inset-0 z-50 overflow-y-auto bg-ink"
    >
      {/* Silent, because no browser will autoplay sound and because a film
          talking over someone filling in a form is the opposite of helpful.
          aria-hidden: it carries nothing the form does not. */}
      <video
        src={video}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        className="fixed inset-0 h-full w-full object-cover"
      />
      <div aria-hidden="true" className="fixed inset-0 bg-ink/85" />

      {/* The click-away sits on the scroll container rather than the card, so
          anywhere off the card closes, including the dark margins. */}
      <div className="relative flex min-h-full items-center justify-center px-4 py-4 sm:px-6" onClick={onClose}>
        <div
          onClick={(e) => e.stopPropagation()}
          className="mx-auto w-full max-w-4xl bg-cream p-6 text-left shadow-2xl shadow-black/50 sm:p-8"
        >
          <div className="mb-4 flex items-start justify-between gap-6">
            <div>
              <h2 className="font-serif text-2xl leading-tight sm:text-3xl">Book a consult</h2>
              <p className="mt-1 text-sm text-ink/60">
                A short call, phone or video. Nothing to prepare.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 -mt-1 shrink-0 p-2 text-[0.7rem] uppercase tracking-[0.22em] text-ink/50 hover:text-ink"
            >
              Close
            </button>
          </div>

          <ConsultBookingForm serviceType={serviceType} />
        </div>
      </div>
    </div>
  )
}
