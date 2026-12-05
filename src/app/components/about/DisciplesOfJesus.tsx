import { coreValues } from "../../data/coreValues";
import Reveal from "../layout/Reveal";
import CoreValuesWheel, { CenterCircle } from "./CoreValuesWheel";

export default function DisciplesOfJesus() {
  return (
    <section className="overflow-hidden bg-biscay px-6 py-20 lg:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-14 xl:flex-row xl:items-center xl:gap-16">
        {/* Left: heading and copy. Fades in and slides into place from the left on scroll. */}
        <Reveal from="left" className="text-white xl:w-[42%] xl:shrink-0">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-portage">
            Our Core Values
          </p>
          <h2 className="text-4xl font-medium leading-tight md:text-5xl lg:text-[3.5rem]">
            <strong className="font-extrabold">JESUS</strong> came to{" "}
            {/* Keep "make DISCIPLES." together on larger screens */}
            <span className="md:whitespace-nowrap">
              make <strong className="font-extrabold">DISCIPLES</strong>.
            </span>
          </h2>
          {/* Side by side on mid-size screens, where the text spans the full width; stacked otherwise */}
          <div className="mt-6 md:grid md:grid-cols-2 md:gap-10 xl:block">
            <p className="max-w-md text-lg leading-8 text-white/85">
              True disciples are people who submit all of life to Jesus as they sit with him, learn
              from him, and intentionally obey his way of life and teachings.
            </p>
            <p className="mt-4 max-w-md text-lg leading-8 text-white/85 md:mt-0 xl:mt-4">
              The way we live is meant to be shaped by who we follow. If we are the kind of
              disciples Jesus came to make, then our lives, as well as the church, will look as
              Jesus intended.
            </p>
          </div>
        </Reveal>

        {/* Right: values diagram */}
        <div className="relative w-full xl:flex-1">
          {/* Decorative circle peeking out behind the panel */}
          <div className="absolute -right-6 -top-10 h-32 w-32 rounded-full bg-portage xl:-right-10 xl:h-40 xl:w-40" />

          <div className="relative rounded-3xl bg-wildsand bg-[url('/fabric_plaid.png')] bg-repeat p-6 shadow-xl sm:p-10">
            {/* Tablet and up: radial diagram (values orbit into place on scroll; see CoreValuesWheel) */}
            <div className="hidden md:block">
              <CoreValuesWheel />
            </div>

            {/* Mobile: center circle with a grid of values */}
            <div className="md:hidden">
              <CenterCircle className="mx-auto h-36 w-36 text-xl" />
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {coreValues.map(({ label, icon: Icon }) => (
                  <li
                    key={label}
                    className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-portage/20 px-3 py-5 text-center"
                  >
                    <Icon className="h-8 w-8 text-biscay" strokeWidth={1.5} aria-hidden />
                    <span className="text-sm font-semibold leading-tight text-biscay">{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

