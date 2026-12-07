import Gallery from '../components/Gallery'
import ProcessTimeline from '../components/ProcessTimeline'
import SlideshowBackground from '../components/SlideshowBackground'
import Reveal from '../components/Reveal'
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
      {/* The archive itself is the ground the page opens on, cross-fading
          rather than sitting still: the same slideshow that used to run
          behind the Giving Back sign-up. */}
      <section className="relative overflow-hidden bg-ink">
        <SlideshowBackground images={MEDIA.givingBackSlideshow} />
        {/* Heavy enough that cream type sits on it without a fight. */}
        <div className="absolute inset-0 bg-ink/80" aria-hidden="true" />

        <div className="relative mx-auto max-w-4xl px-6 py-28 text-center text-cream">
          {/* Title first, then each paragraph a beat behind the last. */}
          <Reveal from="bottom">
            <h1 className="text-4xl leading-tight sm:text-5xl">Our Process</h1>
          </Reveal>
          <div className="mx-auto mt-8 grid max-w-2xl gap-5">
            {OUR_PROCESS_INTRO.map((para, i) => (
              <Reveal key={para} from="bottom" delay={350 + i * 300}>
                <p className="font-serif text-xl leading-relaxed text-cream/90">{para}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* One screen, no inner scrolling: the whole process is meant to be
          taken in at once. Plain ground now that the album is up at the top;
          two scanned backdrops on one page was one too many. */}
      <section className="flex min-h-screen items-center py-16">
        <div className="media-wide">
          {/* The drawing belongs with the steps rather than with the title:
              this is the part of the page about how the work is done. Not
              inverted here — it is back on cream, drawn in its own ink. */}
          {MEDIA.processSetupImage ? (
            <img
              src={MEDIA.processSetupImage}
              alt="A documentary set-up in a living room: a lantern softbox, a panel light, three cameras on tripods and two armchairs"
              className="mx-auto mb-10 w-56 sm:w-64"
            />
          ) : null}
          <h2 className="text-center font-serif text-3xl sm:text-4xl">How we Work</h2>
          {/* The steps give nothing away until you point at one, so say so. */}
          <p className="mb-12 mt-4 text-center text-[0.7rem] uppercase tracking-[0.2em] text-ink/45">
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

      <section className="py-16">
        <Gallery images={MEDIA.processGallery} />
      </section>
    </>
  )
}
