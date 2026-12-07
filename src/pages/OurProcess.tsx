import ProcessTimeline from '../components/ProcessTimeline'
import QuestionList from '../components/QuestionList'
import FeatureStage from '../components/FeatureStage'
import ConsultCta from '../components/ConsultCta'
import {
  DOCUMENTARY_PROCESS,
  OUR_PROCESS_INTRO,
  WHAT_TO_EXPECT,
  MEDIA,
  YOUTUBE,
} from '../data/content'

export default function OurProcess() {
  return (
    <>
      {/* The scanned album is the ground the page opens on now, rather than
          a backdrop halfway down it. */}
      <section className="relative overflow-hidden bg-ink">
        <img
          src={MEDIA.processBackdrop}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Heavy enough that cream type sits on it without a fight. */}
        <div className="absolute inset-0 bg-ink/80" aria-hidden="true" />

        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center text-cream">
          {/* Centred over the eyebrow, so the top of the page reads as one
              stack: drawing, label, title, paragraph. */}
          {MEDIA.processSetupImage ? (
            <img
              src={MEDIA.processSetupImage}
              alt="A documentary set-up in a living room: a lantern softbox, a panel light, three cameras on tripods and two armchairs"
              // Inverted: the drawing is a dark pencil line on nothing, which
              // on a dark ground would be a dark line on a dark ground. The
              // SVG is transparent, so inverting flips the ink and leaves the
              // paper alone.
              className="mx-auto mb-8 w-56 invert sm:w-64"
            />
          ) : null}
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-navy-soft">
            How we work
          </p>
          <h1 className="text-4xl leading-tight sm:text-5xl">Our Process</h1>
          <div className="mx-auto mt-6 grid max-w-2xl gap-5">
            {OUR_PROCESS_INTRO.map((para) => (
              <p key={para} className="font-serif text-xl leading-relaxed text-cream/90">
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* One screen, no inner scrolling: the whole process is meant to be
          taken in at once. Plain ground now that the album is up at the top;
          two scanned backdrops on one page was one too many. */}
      <section className="flex min-h-screen items-center py-16">
        <div className="media-wide">
          {/* The steps give nothing away until you point at one, so say so. */}
          <p className="mb-10 text-center text-[0.7rem] uppercase tracking-[0.2em] text-ink/45">
            Hover to read more
          </p>
          <ProcessTimeline steps={DOCUMENTARY_PROCESS} />
        </div>
      </section>

      {/* Ola's film full screen, then still running behind the questions.
          A heavier veil than Edward's: a wall of small type needs more than
          a paragraph does. */}
      <FeatureStage youtubeId={YOUTUBE.ourProcessFeature} maxVeil={0.72}>
        <div className="mx-auto max-w-6xl text-cream">
          <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.2em] text-navy-soft">
            Before you book
          </p>
          <h2 className="text-center text-3xl sm:text-4xl">What to Expect</h2>

          {/* The scanned print that used to sit beside this is gone: the
              film is the picture now, and two images behind one list is
              one too many. */}
          <div className="mx-auto mt-12 max-w-3xl">
            <QuestionList items={WHAT_TO_EXPECT} />
          </div>
        </div>
      </FeatureStage>

      <ConsultCta
        line="Click here to book a consult"
        sub="A short call, phone or video. Nothing to prepare, and nothing booked at the end of it unless you want it to be."
      />
    </>
  )
}
