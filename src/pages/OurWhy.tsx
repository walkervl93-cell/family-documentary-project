import YouTubeEmbed from '../components/YouTubeEmbed'
import Gallery from '../components/Gallery'
import ConsultCta from '../components/ConsultCta'
import { MEDIA, YOUTUBE, OUR_WHY_TITLE, OUR_WHY_BEFORE, OUR_WHY_AFTER } from '../data/content'

export default function OurWhy() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-6 py-28 text-center">
        <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.2em] text-navy">Purpose</p>
        <h1 className="text-center text-4xl leading-tight sm:text-5xl">{OUR_WHY_TITLE}</h1>
        <div className="mt-8 grid gap-6 text-left">
          {OUR_WHY_BEFORE.map((para) => (
            <p key={para} className="font-serif text-xl leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* Edge to edge: no column, no gutters. Clara's film is the one
          picture on this page and it carries the story either side of it. */}
      <section className="w-full pb-28">
        {/* Clara's master is cut several decibels hotter than the other
            films, so at a shared level she arrives much louder than Rembert,
            Edward or Ola. Held back here rather than re-exported, which keeps
            the upload itself untouched. */}
        <YouTubeEmbed
          id={YOUTUBE.ourWhyFeature}
          title="A Family Documentary Project film"
          placeholder="Feature video"
          autoplayInView
          volume={55}
        />
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-28">
        <div className="grid gap-6 text-left">
          {OUR_WHY_AFTER.map((para) => (
            <p key={para} className="font-serif text-xl leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* The thesis the story above is about. The YouTube upload, not the
          file in public/videos: that one is 640x360 with NO AUDIO, cut down
          to run as a muted background, and these men need to be heard. */}
      <section className="media-wide pb-28">
        <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.2em] text-navy">
          The senior thesis
        </p>
        <h2 className="mb-6 text-center font-serif text-3xl">A Fading Fraternity</h2>
        {/* A third of the column, centred. The footage is old and soft, and
            blown up to full width the softness is all you see; at this size
            it reads as footage rather than as a bad file. Still full width on
            a phone, where a third would be a stamp. */}
        <div className="mx-auto w-full sm:w-1/2 md:w-1/3">
          <YouTubeEmbed
            id={YOUTUBE.fadingFraternity}
            title="A Fading Fraternity"
            placeholder="A Fading Fraternity"
            autoplayInView
          />
        </div>
      </section>


      <ConsultCta sub="Tell us when you are free and we will reach out." />

      <section className="pt-28">
        <Gallery images={MEDIA.documentariesGallery} />
      </section>
    </>
  )
}
