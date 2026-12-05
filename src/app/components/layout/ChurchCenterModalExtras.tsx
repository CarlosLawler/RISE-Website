"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Lock } from "lucide-react";

declare global {
  interface Window {
    // Added by Church Center's modal script (loaded in app/layout.tsx)
    ChurchCenterModal?: { close: () => void };
  }
}

// The id Church Center's modal script gives its full-screen iframe
const MODAL_IFRAME_ID = "ChurchCenterModalIframeExistsInDOM";

// Where Church Center draws its form box inside that iframe (measured; the same at every desktop size):
// 478px wide, centered, starting 50px from the top. Its height changes with the step, so the area
// below the box is left alone. GAP keeps a small margin so clicks right at the box's edge don't close it.
const BOX_HALF_WIDTH = 239;
const BOX_TOP = 50;
const GAP = 8;

// How long the "processed by Church Center" note stays before fading out
const NOTE_MS = 2000;

const closeModal = () => window.ChurchCenterModal?.close();

/**
 * Extras for the Church Center giving pop-up, shown only while it's open:
 * - a note above it saying payments are processed by Church Center (fades out after 5 seconds)
 * - click-off-to-close: clicking the dark backdrop beside or above the form closes the pop-up
 *
 * The pop-up is a cross-origin iframe covering the whole screen, so we can't change anything inside it
 * or see clicks on it. Instead these sit on top of it, over the backdrop.
 */
export default function ChurchCenterModalExtras() {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let el: HTMLElement | null = null;
    let watchedIframe: HTMLElement | null = null;

    const sync = () => {
      const iframe = document.getElementById(MODAL_IFRAME_ID);
      // The script adds the iframe on the first open, then keeps it and hides it (display: none) on close,
      // so also watch the iframe's own style once it exists
      if (iframe && iframe !== watchedIframe) {
        watchedIframe = iframe;
        iframeObserver.observe(iframe, { attributes: true, attributeFilter: ["style"] });
      }
      const open = !!iframe && iframe.style.display !== "none";
      if (open && !el) {
        // The iframe uses the highest possible z-index, so ours must use the same one AND come after
        // the iframe in the page to sit on top. Appending a fresh element to <body> guarantees that.
        el = document.createElement("div");
        document.body.appendChild(el);
        setHost(el);
      } else if (!open && el) {
        el.remove();
        el = null;
        setHost(null);
      }
    };

    const iframeObserver = new MutationObserver(sync);
    const bodyObserver = new MutationObserver(sync);
    bodyObserver.observe(document.body, { childList: true });
    sync();
    return () => {
      bodyObserver.disconnect();
      iframeObserver.disconnect();
      el?.remove();
    };
  }, []);

  if (!host) return null;

  return createPortal(<Extras />, host);
}

function Extras() {
  const layerRef = useRef<HTMLDivElement>(null);
  // This mounts fresh each time the pop-up opens, so the note shows again on every open
  const [noteVisible, setNoteVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setNoteVisible(false), NOTE_MS);
    return () => clearTimeout(timer);
  }, []);

  // Scrolling over the backdrop shouldn't scroll the page hidden behind the pop-up
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const stop = (e: Event) => e.preventDefault();
    layer.addEventListener("wheel", stop, { passive: false });
    return () => layer.removeEventListener("wheel", stop);
  }, []);

  const side = `max(0px, calc(50% - ${BOX_HALF_WIDTH + GAP}px))`;
  const catcher = "pointer-events-auto absolute cursor-pointer";

  return (
    <div ref={layerRef} className="pointer-events-none fixed inset-0 z-[2147483647]">
      {/* Invisible click-off areas over the backdrop: left of the form, right of it, and above it.
          aria-hidden because keyboard users already have Escape and the pop-up's own close button. */}
      <div aria-hidden onClick={closeModal} className={`${catcher} inset-y-0 left-0`} style={{ width: side }} />
      <div aria-hidden onClick={closeModal} className={`${catcher} inset-y-0 right-0`} style={{ width: side }} />
      <div aria-hidden onClick={closeModal} className={`${catcher} inset-x-0 top-0`} style={{ height: BOX_TOP - GAP }} />

      {/* Note in the gap above the form; fades out after NOTE_MS. pointer-events-none so clicks on it
          still close the pop-up. */}
      <div
        className={[
          "pointer-events-none absolute inset-x-0 top-2 flex justify-center px-4 transition-opacity duration-700 motion-reduce:transition-none",
          noteVisible ? "opacity-100" : "opacity-0",
        ].join(" ")}
      >
        <p className="fade-in flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-center font-body text-sm font-semibold text-biscay shadow-lg ring-1 ring-black/5">
          <Lock aria-hidden className="size-4 shrink-0" strokeWidth={2.25} />
          Payments are securely processed by Church Center
        </p>
      </div>
    </div>
  );
}
