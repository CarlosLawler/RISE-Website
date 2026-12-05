"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

// How much of the hero's extra scroll distance it takes for the card to fully ease in.
// The rest of the distance holds the finished card on screen briefly before the page moves on.
const REVEAL_PORTION = 0.6;

export default function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    // Writes the reveal amount (0 → 1) to a CSS variable so scrolling never re-renders React
    const update = () => {
      frame = 0;
      if (reducedMotion.matches) {
        section.style.setProperty("--reveal", "1");
        return;
      }
      // How far we've scrolled through the hero's extra height (the part beyond one screen)
      const distance = section.offsetHeight - window.innerHeight;
      const progress = distance > 0 ? Math.min(Math.max(-section.getBoundingClientRect().top / distance, 0), 1) : 1;
      const t = Math.min(progress / REVEAL_PORTION, 1);
      // Ease-out cubic so the card glides in and settles gently
      section.style.setProperty("--reveal", String(1 - Math.pow(1 - t, 3)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reducedMotion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  return (
    // Taller than the screen: the extra height is the scroll distance used to ease the card in.
    // The inner panel sticks to the viewport during that time, then the page scrolls on as normal.
    <section ref={sectionRef} className="relative h-[180svh] w-full [--reveal:0]">
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Background image, full screen (sits behind the fixed nav bar) */}
        <Image
          src="/welcomeGraphic.jpg"
          alt="Warm living room"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Darken top a bit for contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-transparent" />

        {/* Glass card: fades up into place as the user scrolls */}
        <div className="relative z-10 grid h-full place-items-center px-4 pt-20">
          <div
            className="w-full max-w-xl rounded-2xl border border-white/60 bg-white/55 px-6 py-5 text-center shadow-xl backdrop-blur-xl will-change-[opacity,transform] sm:px-10 sm:py-6"
            style={{
              opacity: "var(--reveal)",
              transform: "translateY(calc((1 - var(--reveal)) * 3rem)) scale(calc(0.96 + var(--reveal) * 0.04))",
            }}
          >
            <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-biscay sm:text-5xl md:text-6xl">
              Welcome Home
            </h1>
            <p className="mt-3 font-body text-sm text-jaguar/80 sm:text-base">
              This is Church, reimagined in living rooms and led by the Spirit
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
