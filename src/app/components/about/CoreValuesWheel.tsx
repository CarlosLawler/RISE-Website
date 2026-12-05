"use client";
import { useEffect, useRef, useState } from "react";
import { coreValues } from "../../data/coreValues";

// Diagram geometry, in % of the square diagram (center is 50, 50)
const ITEM_RADIUS = 38; // where each value sits
const SPOKE_START = 21; // just outside the center circle
const SPOKE_END = 29; // stops short of the icon

// Motion: when the wheel scrolls into view, the values orbit SWEEP degrees around the center into place.
// Hovering the center circle sends them one full turn around it. Slow start, soft landing.
const SWEEP = 120;
const ORBIT_MS = 1800;
const ORBIT_EASING = "cubic-bezier(0.45, 0, 0.15, 1)";
const FADE_MS = 1000;

/**
 * Tablet-and-up radial diagram of the core values around "Disciples of Jesus".
 *
 * How the orbit works: each value sits at the top of its own full-size layer, and that layer is rotated
 * to the value's spot on the circle. Animating the layer's rotation moves the value along the circle.
 * The value itself is rotated by the opposite amount with the same timing, so its icon and text stay
 * upright the whole way round. Each spoke is drawn inside its value's layer, so it moves with it.
 *
 * Everything here is plain HTML (no SVG) on purpose: browsers animate rotating HTML layers on the
 * graphics card, but rotating SVG shapes get redrawn every frame on the main thread, which made the
 * spokes stutter whenever the page was busy (e.g. with the photo carousel running).
 * will-change keeps each layer on the graphics card for the whole animation.
 */
export default function CoreValuesWheel() {
  const ref = useRef<HTMLDivElement>(null);
  // Extra rotation added to every value: starts behind its spot, 0 once in place, +360 per hover orbit
  const [offset, setOffset] = useState(-SWEEP);
  const [shown, setShown] = useState(false);
  const [motion, setMotion] = useState(true);
  // Ignore new hover orbits until the current one finishes
  const busyUntil = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotion(false);
      setOffset(0);
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setOffset(0);
        setShown(true);
        busyUntil.current = Date.now() + ORBIT_MS;
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const orbitOnce = () => {
    if (!motion || !shown || Date.now() < busyUntil.current) return;
    busyUntil.current = Date.now() + ORBIT_MS;
    setOffset((o) => o + 360);
  };

  const transition = motion
    ? `rotate ${ORBIT_MS}ms ${ORBIT_EASING}, opacity ${FADE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`
    : undefined;
  const angleOf = (i: number) => (i / coreValues.length) * 360 + offset; // clockwise from the top

  return (
    <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[640px]">
      <ul>
        {coreValues.map(({ label, icon: Icon }, i) => {
          const angle = angleOf(i);
          return (
            // Full-size layer, rotated to this value's spot. pointer-events-none so the layers don't
            // block hovering the center circle or the other values.
            <li
              key={label}
              className="pointer-events-none absolute inset-0 will-change-[rotate,opacity]"
              style={{ rotate: `${angle}deg`, opacity: shown ? 1 : 0, transition }}
            >
              {/* Spoke: points straight up from just outside the center circle, toward this value */}
              <span
                aria-hidden
                className="absolute left-1/2 w-[0.3%] min-w-px -translate-x-1/2 bg-portage"
                style={{ top: `${50 - SPOKE_END}%`, height: `${SPOKE_END - SPOKE_START}%` }}
              />
              {/* Sits at the top of its layer; counter-rotated so it stays upright */}
              <div
                className="pointer-events-auto absolute w-32 -translate-x-1/2 -translate-y-1/2 will-change-[rotate]"
                style={{ left: "50%", top: `${50 - ITEM_RADIUS}%`, rotate: `${-angle}deg`, transition }}
              >
                {/* Hover: the value rises slightly and its icon grows */}
                <div className="group flex flex-col items-center gap-2 text-center transition-[translate] duration-500 ease-soft hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <Icon
                    className="h-10 w-10 text-biscay transition-[scale] duration-500 ease-soft group-hover:scale-[1.2] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                  <span className="text-sm font-semibold leading-tight text-biscay">{label}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* After the layers so it sits on top of them. Hover: grows, and the values orbit once around it. */}
      <CenterCircle
        onMouseEnter={orbitOnce}
        className="absolute left-1/2 top-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 text-2xl"
      />
    </div>
  );
}

export function CenterCircle({ className, onMouseEnter }: { className: string; onMouseEnter?: () => void }) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      className={`flex items-center justify-center rounded-full bg-biscay text-center font-bold leading-tight text-white shadow-lg transition-[scale,box-shadow] duration-500 ease-soft hover:scale-110 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:scale-100 ${className}`}
    >
      Disciples
      <br />
      of Jesus
    </div>
  );
}
