"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

// Slow and soft. The fade uses an even ease-in-out so it brightens gradually instead of popping in at
// the start; the drift uses a long ease-out so it glides to a stop rather than braking.
const DURATION_MS = 1200;
const FADE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
const DRIFT_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
// Where the content starts relative to its final spot: a little below, or a little to the left
const START_OFFSET = { below: "0 1rem", left: "-2.5rem 0" };

/**
 * Fades its content in (and drifts it up slightly) the first time it scrolls into view.
 * `delay` (ms) staggers neighbouring items; `from="left"` slides it in from the left instead of from below.
 * `as="li"` renders a list item (for fading in items of a list).
 *
 * Tip: put hover animations on an element inside the Reveal, not on the Reveal itself; its transition
 * setting would override theirs. Users who prefer reduced motion just see the content.
 *
 * The hidden state is set with inline styles and fully removed once shown, so a revealed wrapper has
 * no opacity/translate left on it. That matters: those would create a new stacking context and could
 * change how the content layers with things around it (e.g. the overlapping card and photos).
 */
export default function Reveal({
  children,
  delay = 0,
  from = "below",
  as: Tag = "div",
  className,
  "aria-hidden": ariaHidden,
}: {
  children?: ReactNode;
  delay?: number;
  from?: keyof typeof START_OFFSET;
  as?: "div" | "li";
  className?: string;
  "aria-hidden"?: boolean;
}) {
  // Typed loosely so the same ref works whether this renders a <div> or an <li>
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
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
    <Tag
      ref={ref}
      className={className}
      aria-hidden={ariaHidden}
      style={
        shown
          ? {
              transition: `opacity ${DURATION_MS}ms ${FADE_EASING} ${delay}ms, translate ${DURATION_MS}ms ${DRIFT_EASING} ${delay}ms`,
            }
          : { opacity: 0, translate: START_OFFSET[from] }
      }
    >
      {children}
    </Tag>
  );
}
