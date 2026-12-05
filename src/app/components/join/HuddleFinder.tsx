"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { CalendarDays, Users } from "lucide-react";
import { huddles } from "../../data/joinPage";
import EmptyState from "./EmptyState";
import { prefillConnectForm } from "./connectPrefill";

// Leaflet touches `window`, so the map only renders in the browser.
const HuddleMap = dynamic(() => import("./HuddleMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-gallery" />,
});

// Numbers match each huddle's position in data/joinPage.ts (shown on the list and the map pins).
const numbered = huddles.map((huddle, i) => ({ ...huddle, number: i + 1 }));

export default function HuddleFinder() {
  const [selectedId, setSelectedId] = useState<string | null>(numbered[0]?.id ?? null);
  // Bumped on every click (list or map), so the map zooms in again even if that huddle was already selected
  const [focusRequest, setFocusRequest] = useState(0);
  const select = useCallback((id: string) => {
    setSelectedId(id);
    setFocusRequest((n) => n + 1);
  }, []);

  if (huddles.length === 0) {
    return (
      <EmptyState message="Discipleship huddles are forming now. Connect with us and we'll let you know when one opens near you." />
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* List: on desktop, no taller than the map card next to it (map + caption) */}
      <div className="lg:max-h-[calc(var(--map-h)+2.5rem)] lg:overflow-y-auto lg:p-1">
        <ul className="space-y-4">
          {numbered.map((h) => {
            const selected = h.id === selectedId;
            return (
              <li
                key={h.id}
                onClick={() => select(h.id)}
                className={[
                  // group: hovering the card gives its button a small attention wiggle (cta-nudge, globals.css)
                  "group flex cursor-pointer gap-3 rounded-2xl bg-biscay p-3 text-white transition sm:gap-4",
                  selected ? "ring-4 ring-portage" : "ring-0 hover:ring-2 hover:ring-portage/60",
                ].join(" ")}
              >
                <div className="relative aspect-[4/3] w-28 shrink-0 self-center overflow-hidden rounded-xl sm:w-40">
                  <Image src={h.imageSrc} alt={h.imageAlt} fill sizes="160px" className="object-cover" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => select(h.id)}
                    className="flex items-start gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portage"
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-portage font-display text-sm font-bold text-jaguar sm:size-7 sm:text-base">
                      {h.number}
                    </span>
                    <h3 className="font-display text-lg font-bold leading-tight sm:text-xl">{h.name}</h3>
                  </button>

                  <dl className="space-y-0.5 text-xs text-white/85 sm:text-sm">
                    <div className="flex items-center gap-2">
                      <Users aria-hidden="true" className="size-4 shrink-0 text-portage" strokeWidth={1.75} />
                      <dt className="sr-only">Who</dt>
                      <dd>{h.audience}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-portage" strokeWidth={1.75} />
                      <dt className="sr-only">When</dt>
                      <dd>
                        {h.day} @ {h.time}
                      </dd>
                    </div>
                  </dl>

                  <a
                    href="#connect"
                    onClick={() => prefillConnectForm({ kind: "huddle", option: h.formOption })}
                    className="cta-nudge cta-nudge-sm mt-auto inline-flex items-center justify-center rounded-lg bg-white px-3 py-1.5 font-display text-sm font-bold text-jaguar transition-colors hover:bg-gallery focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portage sm:py-2 sm:text-base"
                  >
                    Ask About This Huddle
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Map (shown first on mobile) */}
      <div className="order-first overflow-hidden rounded-2xl border border-gallery bg-white shadow-sm lg:order-last">
        {/* --map-h is set on the tab panel in Churches.tsx (desktop only) */}
        <div className="isolate h-72 overflow-hidden sm:h-96 lg:h-[var(--map-h)]">
          <HuddleMap huddles={numbered} selectedId={selectedId} focusRequest={focusRequest} onSelect={select} />
        </div>
        {/* Fixed 2.5rem tall: Churches.tsx counts on it to match the House Churches tab's height */}
        <p className="flex h-10 items-center justify-center border-t border-gallery px-4 text-center text-sm italic text-biscay/80">
          Approximate areas · Details shared after connecting
        </p>
      </div>
    </div>
  );
}
