"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

// How far the page scrolls while the opener collapses from full screen to its normal height
const ROLL_PX = 140;

/**
 * Tablet and up: the opener fills the whole screen on load (bigger photo, text centered). Over the first
 * ROLL_PX of scrolling it collapses to its normal height: the photo shrinks and settles, the text moves
 * up with it, and the content below rises quickly, like a curtain rolling up.
 *
 * --open (1 = full screen, 0 = normal) drives the grid's min-height (see the className below). It's set
 * straight on the element on each scroll frame, so scrolling never re-renders React.
 *
 * Because the section's height changes with scroll, two things are handled specially:
 * - In-page links (e.g. "Find a Gathering"): the browser works out where to scroll before it starts, so
 *   the opener is collapsed at the moment of the click, before the scroll begins; otherwise the shrink
 *   during the scroll would make it overshoot. It stays collapsed until that scroll is past the roll.
 * - Opening the page at a #section: starts collapsed, then scrolls to that section.
 * Scroll anchoring (the browser nudging the scroll position when content above changes size) is turned
 * off on this page, since it would cancel the effect.
 */
export default function JoinUsHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const root = document.documentElement;
    const prevAnchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none";

    let frame = 0;
    let forcedClosed = false;
    const setOpen = (open: number) => section.style.setProperty("--open", String(open));

    const update = () => {
      frame = 0;
      if (forcedClosed && window.scrollY >= ROLL_PX) forcedClosed = false;
      if (forcedClosed) return setOpen(0);
      const progress = Math.min(Math.max(window.scrollY / ROLL_PX, 0), 1);
      // Collapses briskly at first, then eases into its final size
      setOpen(Math.pow(1 - progress, 2));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const closeNow = () => {
      forcedClosed = true;
      setOpen(0);
    };
    // Capture phase, so this runs before the browser starts scrolling to the link's target
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (link instanceof HTMLAnchorElement && link.pathname === window.location.pathname && link.hash) closeNow();
    };

    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) {
      closeNow();
      target.scrollIntoView();
    } else {
      update();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      root.style.overflowAnchor = prevAnchor;
    };
  }, []);

  return (
    // No top padding here: the photo runs up behind the fixed nav bar (white over this section; see
    // join/page.tsx) so there's no strip of navy between them. The text column clears the bar itself.
    // --open starts at 1 so the first paint is already full screen.
    <section ref={ref} id="join-hero" className="overflow-hidden bg-biscay [--open:1]">
      {/* Tablet+: at least 500px tall (plus 7rem behind the nav bar), plus however much more it takes to fill the screen, scaled by --open.
          The photo column stretches with it (bigger photo) and the text stays vertically centered. */}
      <div className="mx-auto grid max-w-[1440px] md:min-h-[calc(500px+7rem+max(0px,100svh-7rem-500px)*var(--open))] md:grid-cols-[48%_52%]">
        {/* Hero copy */}
        {/* The extra 7rem of top padding clears the fixed nav bar */}
        <div className="relative z-10 flex items-center px-6 pb-14 pt-42 sm:px-10 md:px-14 md:pb-20 md:pt-48 lg:px-20">
          <div className="max-w-xl font-body text-white">
            <p className="text-portage mb-3 text-xs font-semibold tracking-[0.24em] uppercase sm:text-sm">
              Join a House Church
            </p>

            <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find a community
              <br className="hidden sm:block" /> where you can grow
            </h1>

            <p className="text-gallery mt-6 max-w-md text-base leading-relaxed sm:text-lg">
              RISE gathers in homes throughout Columbus to worship, build
              genuine relationships, and follow Jesus together.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
              {/* Both links lift and grow slightly on hover */}
              <Link
                href="#gatherings"
                className="text-biscay bg-white rounded-xl px-8 py-3 font-semibold transition-[translate,scale,box-shadow,background-color,color] duration-300 ease-soft hover:-translate-y-0.5 hover:scale-[1.03] motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 hover:shadow-lg hover:bg-gallery focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Find a Gathering
              </Link>

              {/* Churches.tsx opens its Discipleship Huddles tab for links to #huddles */}
              <Link
                href="#huddles"
                className="inline-block font-semibold text-white underline decoration-white/50 underline-offset-4 transition-[translate,scale,box-shadow,background-color,color] duration-300 ease-soft hover:-translate-y-0.5 hover:scale-[1.03] motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 hover:text-portage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Find a Huddle
              </Link>
            </div>
          </div>
        </div>

        {/* Hero image: fills the column edge to edge, with a curved left edge on desktop */}
        <div className="relative min-h-[330px] sm:min-h-[400px] md:min-h-full">
          <Image
            src="/whatIsRise.JPG"
            alt="People gathered in a home, talking and reading the Bible together"
            fill
            priority
            sizes="(min-width: 768px) 52vw, 100vw"
            className="object-cover"
          />
          {/* Navy curve over the image's left edge (stretches with the column) */}
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-y-0 left-0 hidden h-full w-28 text-biscay md:block lg:w-36"
          >
            <path d="M0 0 H100 C40 30 8 65 0 100 Z" fill="currentColor" />
          </svg>
        </div>
      </div>
    </section>
  );
}
