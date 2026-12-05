"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

// Links scale up with the screen: phones are tight on space, wide screens felt empty
// Hover/keyboard focus fades in a soft highlight behind the link. The padding gives the highlight
// room; the gaps between links are reduced by the same amount so the spacing looks unchanged.
const linkBase =
  "rounded-lg px-2 py-1 text-sm font-semibold transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3 sm:text-base lg:text-lg";
const linkColors = {
  dark: "text-white hover:bg-white/20 focus-visible:bg-white/20 focus-visible:outline-white",
  light: "text-biscay hover:bg-biscay/10 focus-visible:bg-biscay/10 focus-visible:outline-biscay",
};
// The current page's link is underlined, in the same color as its text (decoration defaults to currentColor)
const currentClass = "underline decoration-2 underline-offset-[6px]";
const isCurrent = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

// Shared timing so the bar, emblem, and titles all move together (and stay still for reduced-motion users)
const ease = "duration-500 ease-in-out motion-reduce:transition-none";

// The logos are white PNGs. For the light bar they're shown in navy by using each PNG as a stencil
// (CSS mask) over a navy fill, laid exactly on top of the white image; the two cross-fade.
const navyStencil = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
});

/**
 * @param lightOverId Optional id of a section (e.g. a navy page opener). While that section is under
 *   the bar, the bar is inverted (white with navy text) so it doesn't sit blue-on-blue; once the section
 *   scrolls up past the bar, it fades back to the normal navy bar.
 */
export default function NavBar({ lightOverId }: { lightOverId?: string } = {}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // Pages with a lightOverId start light, since that section is at the top when the page loads
  const [light, setLight] = useState(!!lightOverId);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (lightOverId) {
        const section = document.getElementById(lightOverId);
        const barBottom = barRef.current?.offsetHeight ?? 0;
        setLight(!!section && section.getBoundingClientRect().bottom > barBottom);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [lightOverId]);

  const pathname = usePathname();
  const linkClass = `${linkBase} ${light ? linkColors.light : linkColors.dark}`;
  // Props for a link to one of the site's pages: underlined (and announced as the current page) when you're on it
  const pageLink = (href: string) =>
    isCurrent(pathname, href)
      ? { href, "aria-current": "page" as const, className: `${linkClass} ${currentClass}` }
      : { href, className: linkClass };

  return (
    <div
      ref={barRef}
      className={[
        "fixed inset-x-0 top-0 z-50 shadow-lg backdrop-blur transition-colors duration-500",
        // More solid at the top of the page, slightly see-through once scrolled
        light
          ? scrolled
            ? // Nearly solid: see-through white over the navy section would look grey-blue
              "bg-white/95 text-biscay"
            : "bg-white/[0.97] text-biscay"
          : scrolled
            ? "bg-biscay/90 text-white supports-[backdrop-filter]:bg-biscay/80"
            : "bg-biscay/[0.97] text-white",
      ].join(" ")}
    >
      <nav
        className={[
          // Full width so the emblem/title hug the left edge and the links hug the right
          `flex items-center justify-between px-4 sm:px-6 lg:px-10 transition-[height] ${ease}`,
          // Taller at the top of the page, compact once scrolled. Fixed heights (not padding around the
          // content) so the bar shrinks smoothly instead of jumping when the title swaps.
          scrolled ? "h-12" : "h-20 sm:h-[6.25rem]",
        ].join(" ")}
      >
        {/* aria-label names the link on phones, where only the emblem shows */}
        <Link href="/" aria-label="RISE Discipleship Network home" className="flex shrink-0 items-center gap-2">
          {/* Emblem stays put and shrinks with the bar. The PNG has ~10% transparent padding around
              the circle, so the negative margin pulls it in to line up with the title. */}
          <span className={`relative shrink-0 transition-[margin] ${ease} ${scrolled ? "-m-1" : "-m-2"}`}>
            <Image
              src="/NewEmblem.png"
              alt=""
              width={1254}
              height={1254}
              sizes="84px"
              priority
              className={[
                // max-w-none: the negative margin narrows the link, and the default max-width:100% would squash the circle
                `block w-auto max-w-none transition-[height,opacity] ${ease}`,
                scrolled ? "h-11" : "h-16 sm:h-[5.25rem]",
                light ? "opacity-0" : "opacity-100",
              ].join(" ")}
            />
            {/* Navy version for the light bar */}
            <span
              aria-hidden
              className={`absolute inset-0 bg-biscay transition-opacity ${ease} ${light ? "opacity-100" : "opacity-0"}`}
              style={navyStencil("/NewEmblem.png")}
            />
          </span>
          {/* Phones have no room for the title next to the nav links, so the emblem stands alone there */}
          {/* Both titles are always rendered in the same grid cell and cross-fade: the full title shrinks
              away as the short logo grows in, so the swap reads as one smooth morph. */}
          <span className="hidden sm:grid">
            <span
              aria-hidden
              className={[
                `col-start-1 row-start-1 origin-left self-center font-display text-2xl font-bold uppercase leading-[0.95] transition-[opacity,scale] ${ease}`,
                scrolled ? "scale-[0.6] opacity-0" : "scale-100 opacity-100",
              ].join(" ")}
            >
              RISE
              <br />
              Discipleship
              <br />
              Network
            </span>
            <span
              className={[
                `relative col-start-1 row-start-1 origin-left self-center transition-[opacity,scale] ${ease}`,
                scrolled ? "scale-100 opacity-100" : "scale-[1.3] opacity-0",
              ].join(" ")}
            >
              <Image
                src="/riseShortLogo.png"
                alt=""
                width={140}
                height={28}
                priority
                className={`block transition-opacity ${ease} ${light ? "opacity-0" : "opacity-100"}`}
              />
              {/* Navy version for the light bar */}
              <span
                aria-hidden
                className={`absolute inset-0 bg-biscay transition-opacity ${ease} ${light ? "opacity-100" : "opacity-0"}`}
                style={navyStencil("/riseShortLogo.png")}
              />
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-0 lg:gap-4">
          {/* About stays underlined on its sub-pages too (e.g. /about/statements-of-faith) */}
          <Link {...pageLink("/")}>Home</Link>
          <Link {...pageLink("/about")}>About</Link>
          {/* Opens in the Church Center pop-up (script loaded in app/layout.tsx). If that script hasn't
              loaded, it falls back to opening the giving page in a new tab. */}
          <a
            href="https://risedn.churchcenter.com/giving"
            target="_blank"
            rel="noopener noreferrer"
            data-open-in-church-center-modal="true"
            className={linkClass}
          >
            Give
          </a>
          <a
            href="/join"
            aria-current={isCurrent(pathname, "/join") ? "page" : undefined}
            className={[
              `ml-2 whitespace-nowrap rounded-xl px-3 sm:ml-3 py-1.5 text-sm font-semibold shadow transition-[padding,background-color,color] hover:opacity-90 sm:px-4 sm:text-base lg:px-6 lg:text-lg ${ease}`,
              // Inverted on the light bar so it still stands out
              light ? "bg-biscay text-white" : "bg-white text-biscay",
              // Slimmer in the compact bar so it doesn't touch the bar's edges
              scrolled ? "sm:py-1" : "sm:py-2",
              isCurrent(pathname, "/join") && currentClass,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            Join Us
          </a>
        </div>
      </nav>
    </div>
  );
}
