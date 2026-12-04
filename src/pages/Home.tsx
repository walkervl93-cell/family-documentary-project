import HomeStage from '../components/HomeStage'
import Gallery from '../components/Gallery'
import YouTubeEmbed from '../components/YouTubeEmbed'
import ConsultBookingForm from '../components/ConsultBookingForm'
import { HOME_INTRO, MEDIA, YOUTUBE } from '../data/content'

export default function Home() {
  return (
    <>
      {/* The film, and the three ways a documentary can be made, over it. */}
      <HomeStage />

      {/* The reel, as a YouTube embed, once the stage has let go. Muted at
          the start because no browser will autoplay sound; the viewer unmutes
          from the player. */}
      <section className="media-wide pt-20">
        <YouTubeEmbed
          id={YOUTUBE.homeHero}
          title="The Family Documentary Project"
          placeholder="Home hero video (YouTube)"
        />
      </section>

      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="text-center font-serif text-lg leading-relaxed sm:text-xl">{HOME_INTRO}</p>
      </section>

      <section className="media-wide pb-16">
        <YouTubeEmbed id={YOUTUBE.homeFeature}
          title="A Family Documentary Project film"
          placeholder="Feature video" />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <Gallery images={MEDIA.homeGallery} />
      </section>

      <section id="book-consult" className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h2 className="text-center text-3xl">Let's Connect</h2>
        <p className="mt-3 text-center text-ink/70">
          Ready to start telling your family's story? Book a free consult below. No payment
          required.
        </p>
        <div className="mt-8">
          <ConsultBookingForm serviceType="documentary" />
        </div>
      </section>
    </>
  )
}
