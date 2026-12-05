"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

// Slow and soft. The fade uses an even ease-in-out so it brightens gradually instead of popping in at
// the start; the drift uses a long ease-out so it glides to a stop rather than braking.
const DURATION_MS = 1200;
const FADE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
const DRIFT_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
// How far below its final spot the content starts
const DRIFT = "1rem";

/**
 * Fades its content in (and drifts it up slightly) the first time it scrolls into view.
 * `delay` (ms) staggers neighbouring items. Users who prefer reduced motion just see the content.
 *
 * The hidden state is set with inline styles and fully removed once shown, so a revealed wrapper has
 * no opacity/translate left on it. That matters: those would create a new stacking context and could
 * change how the content layers with things around it (e.g. the overlapping card and photos).
 */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      // Starts once the top of the block is a little way into the screen
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={
        shown
          ? {
              transition: `opacity ${DURATION_MS}ms ${FADE_EASING} ${delay}ms, translate ${DURATION_MS}ms ${DRIFT_EASING} ${delay}ms`,
            }
          : { opacity: 0, translate: `0 ${DRIFT}` }
      }
    >
      {children}
    </div>
  );
}
