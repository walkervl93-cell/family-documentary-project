import HomeStage from '../components/HomeStage'
import Gallery from '../components/Gallery'
import YouTubeEmbed from '../components/YouTubeEmbed'
import ConsultBookingForm from '../components/ConsultBookingForm'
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
        <h2 className="font-serif text-3xl sm:text-4xl">A documentary that fits your family</h2>
        <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-ink/70">{WHAT_WE_OFFER}</p>
      </section>

      <section className="media-wide">
        <YouTubeEmbed
          id={YOUTUBE.homeFeature}
          title="A Family Documentary Project film"
          placeholder="Feature video"
          square
        />
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-20 pt-14">
        <p className="text-center font-serif text-lg leading-relaxed sm:text-xl">{HOME_INTRO}</p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <Gallery images={MEDIA.homeGallery} />
      </section>

      <section id="book-consult" className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h2 className="text-center text-3xl">Let's Connect</h2>
        <p className="mt-3 text-center text-ink/70">
          Ready to start telling your family's story? Tell us when you are free and we will
          be in touch.
        </p>
        <div className="mt-8">
          <ConsultBookingForm serviceType="documentary" />
        </div>
      </section>
    </>
  )
}
