import HomeStage from '../components/HomeStage'
import FeatureStage from '../components/FeatureStage'
import Gallery from '../components/Gallery'
import ConsultCta from '../components/ConsultCta'
import { HOME_INTRO, MEDIA, PHONE_FILM_FOCUS, YOUTUBE } from '../data/content'

export default function Home() {
  return (
    <>
      {/* The film, and the four ways a documentary can be made, over it.
          The reel that used to sit in its own frame below this is gone: it
          is the same film, and it is now playing full screen up there. */}
      <HomeStage />

      {/* Out of the film and onto the page. Over the footage this was a
          wall of small type fighting a moving picture behind it. */}
      {/* Edward's film, built like the hero: full screen with nothing on
          it, then still running underneath while the words scroll over. */}
      <FeatureStage
        youtubeId={YOUTUBE.homeFeature}
        paragraphs={[HOME_INTRO]}
        phoneFocus={PHONE_FILM_FOCUS.homeFeature}
      />


      <ConsultCta
        sub="Tell us when you are free and we will reach out."
      />

      {/* Edge to edge: the band is the full width of the window. */}
      <section className="pt-28">
        <Gallery images={MEDIA.homeGallery} />
      </section>
    </>
  )
}
