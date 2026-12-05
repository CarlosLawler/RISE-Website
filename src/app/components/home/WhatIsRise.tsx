import Image from "next/image";
import Link from "next/link";
import Reveal from "../layout/Reveal";

export default function HomeWhatIsRise() {
  // On tablet/desktop the navy background shape is drawn by the wrapper in app/page.tsx
  return (
    <section
      id="about"
      aria-labelledby="what-is-rise-heading"
      className="relative rounded-br-[100%_4rem] bg-biscay md:rounded-none md:bg-transparent"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-28 pt-16 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 md:pb-36 md:pt-24 lg:gap-16">
        {/* Text first on every screen size, so phones read the heading before the photo */}
        <Reveal className="font-body text-white">
          <h2
            id="what-is-rise-heading"
            className="font-display text-4xl font-bold tracking-tight sm:text-5xl"
          >
            What is RISE?
          </h2>
          <p className="mt-4 text-lg font-semibold leading-snug sm:text-xl">
            Not just another church – a movement of disciple-making community.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-gallery/90 sm:text-base">
            RISE is a network of Spirit-led house churches meeting in living rooms – where faith feels personal, not
            performative. Instead of weekly spectatorship, we gather like family: sharing meals, studying Scripture,
            praying, and growing in real relationship. It&apos;s a simpler, deeper way of being the Church – one built
            on constant fellowship.
          </p>
          <Link
            href="/about"
            // Hover: lifts and grows slightly
            className="mt-8 inline-block rounded-xl bg-white px-8 py-3 font-semibold text-biscay shadow transition-[translate,scale,box-shadow,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 hover:bg-gallery focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Learn More
          </Link>
        </Reveal>

        <Reveal delay={200} className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-2xl">
          <Image
            src="/whatIsRise.JPG"
            alt="People gathered in a home, talking and reading the Bible together"
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
}
