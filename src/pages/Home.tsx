import HomeStage from '../components/HomeStage'
import FeatureStage from '../components/FeatureStage'
import Gallery from '../components/Gallery'
import ConsultCta from '../components/ConsultCta'
import Reveal from '../components/Reveal'
import { HOME_INTRO, MEDIA, WHAT_WE_OFFER, YOUTUBE } from '../data/content'

export default function Home() {
  return (
    <>
      {/* The film, and the four ways a documentary can be made, over it.
          The reel that used to sit in its own frame below this is gone: it
          is the same film, and it is now playing full screen up there. */}
      <HomeStage />

      {/* Out of the film and onto the page. Over the footage this was a
          wall of small type fighting a moving picture behind it. */}
      <section className="mx-auto max-w-3xl px-6 pb-16 pt-24 text-center">
        {/* Title first, paragraph a beat later, both dissolving upward. */}
        <Reveal from="bottom">
          <h2 className="font-serif text-3xl sm:text-4xl">A documentary that fits your family</h2>
        </Reveal>
        <Reveal from="bottom" delay={350}>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-ink/70">{WHAT_WE_OFFER}</p>
        </Reveal>
      </section>

      {/* Edward's film, built like the hero: full screen with nothing on
          it, then still running underneath while the words scroll over. */}
      <FeatureStage youtubeId={YOUTUBE.homeFeature} paragraphs={[HOME_INTRO]} />


      <ConsultCta
        line="Click here to book a consult"
        sub="Tell us when you are free and we will be in touch."
      />

      {/* Edge to edge: the band is the full width of the window. */}
      <section className="py-16">
        <Gallery images={MEDIA.homeGallery} />
      </section>
    </>
  )
}
