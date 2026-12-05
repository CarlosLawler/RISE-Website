"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Expand, Minus, Plus } from "lucide-react";
import * as maplibregl from "maplibre-gl";
import type { StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { DEFAULT_HUDDLE_RADIUS_METERS, type Huddle } from "../../data/joinPage";

type NumberedHuddle = Huddle & { number: number };

type HuddleMapProps = {
  huddles: NumberedHuddle[];
  selectedId: string | null;
  /** Changes whenever a huddle is clicked, to zoom in on it again even if it was already selected */
  focusRequest: number;
  onSelect: (id: string) => void;
};

// OpenFreeMap: free, no API key, no usage limits. Map data © OpenStreetMap contributors.
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

// MapLibre does its heavy lifting in a background worker script. Webpack can't find it
// on its own, so `pnpm install` copies it into /public (see "postinstall" in package.json).
maplibregl.setWorkerUrl(`/maplibre-gl-worker.mjs?v=${maplibregl.getVersion()}`);

const COLUMBUS: [number, number] = [-82.9988, 39.9612]; // [lng, lat]
const MIN_ZOOM = 9;
const MAX_ZOOM = 14; // capped so nobody can zoom down to street level
// Zoomed out past this, huddles show as pins (circles get too small to read). From this zoom in,
// they show as approximate circles instead, so a pin never points at a precise spot up close.
const AREA_ZOOM = 12;

// Site palette (globals.css)
const C = {
  jaguar: "#000114",
  biscay: "#12325f",
  mariner: "#1e4cea",
  portage: "#91a9f4",
  wildsand: "#f4f4f4",
};

/**
 * Recolors OpenFreeMap's "Positron" style to the RISE palette.
 * Keys are layer ids from that style; tweak any color here.
 */
const BRAND_PAINT: Record<string, Record<string, string>> = {
  background: { "background-color": C.wildsand },
  park: { "fill-color": "#e3e9f7" },
  landcover_wood: { "fill-color": "#e3e9f7" },
  landuse_residential: { "fill-color": "#eeeef0" },
  building: { "fill-color": "#e9eaee", "fill-outline-color": "#dfe1e7" },
  water: { "fill-color": "#c9d5fb" },
  waterway: { "line-color": "#b4c5f8" },
  highway_minor: { "line-color": "#e2e5ec" },
  highway_major_casing: { "line-color": "#d5dae6" },
  highway_motorway_casing: { "line-color": "#c7cfe2" },
  highway_motorway_bridge_casing: { "line-color": "#c7cfe2" },
  railway: { "line-color": "#dde1ea" },
  railway_transit: { "line-color": "#dde1ea" },
  railway_service: { "line-color": "#dde1ea" },
  water_name_point_label: { "text-color": "#4a63b5" },
  water_name_line_label: { "text-color": "#4a63b5" },
  "highway-name-minor": { "text-color": "#7a869c" },
  "highway-name-major": { "text-color": "#6a7891" },
  label_other: { "text-color": "#5a6f92" },
  label_village: { "text-color": C.biscay },
  label_town: { "text-color": C.biscay },
  label_city: { "text-color": C.biscay },
  label_city_capital: { "text-color": C.biscay },
};

function brandStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const paint = BRAND_PAINT[layer.id];
      return paint && "paint" in layer ? ({ ...layer, paint: { ...layer.paint, ...paint } } as typeof layer) : layer;
    }),
  };
}

const radiusOf = (h: Huddle) => h.radiusMeters ?? DEFAULT_HUDDLE_RADIUS_METERS;

/** Rough meters → degrees, good enough at city scale. */
function offsets(lat: number, meters: number) {
  const dLat = meters / 111_320;
  return { dLat, dLng: meters / (111_320 * Math.cos((lat * Math.PI) / 180)) };
}

function circlePolygon(h: Huddle, selected: boolean) {
  const { dLat, dLng } = offsets(h.approxLat, radiusOf(h));
  const ring: [number, number][] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * 2 * Math.PI;
    ring.push([h.approxLng + dLng * Math.cos(a), h.approxLat + dLat * Math.sin(a)]);
  }
  return {
    type: "Feature" as const,
    properties: { id: h.id, selected },
    geometry: { type: "Polygon" as const, coordinates: [ring] },
  };
}

function boundsOf(targets: Huddle[]) {
  const bounds = new maplibregl.LngLatBounds();
  for (const h of targets) {
    const { dLat, dLng } = offsets(h.approxLat, radiusOf(h) * 1.3);
    bounds.extend([h.approxLng - dLng, h.approxLat - dLat]);
    bounds.extend([h.approxLng + dLng, h.approxLat + dLat]);
  }
  return bounds;
}

/** Frames the given huddles (their whole approximate circles) in view. */
function fitHuddles(map: maplibregl.Map, targets: Huddle[], maxZoom: number) {
  if (targets.length === 0) {
    map.flyTo({ center: COLUMBUS, zoom: 11, duration: 600 });
    return;
  }
  map.fitBounds(boundsOf(targets), { padding: 48, maxZoom, duration: 600 });
}

/** Zooms in on one huddle, always at least far enough that it shows as a circle (not a pin). */
function focusHuddle(map: maplibregl.Map, h: Huddle) {
  const camera = map.cameraForBounds(boundsOf([h]), { padding: 48, maxZoom: 13 });
  map.flyTo({
    center: [h.approxLng, h.approxLat],
    // Small maps (phones) would otherwise stop short of the circle zoom
    zoom: Math.max(camera?.zoom ?? 13, AREA_ZOOM + 0.25),
    duration: 800,
  });
}

const controlButton =
  "flex size-11 items-center justify-center text-biscay transition-colors hover:bg-wildsand hover:text-mariner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mariner disabled:cursor-not-allowed disabled:text-silver disabled:hover:bg-white";

function pinElement(h: NumberedHuddle, selected: boolean) {
  const el = document.createElement("button");
  el.type = "button";
  el.title = h.name;
  el.setAttribute("aria-label", `Show ${h.name} on the map`);
  // The selected pin is brighter and sits above the others
  el.className = `relative block h-[42px] w-8 cursor-pointer drop-shadow-md ${selected ? "z-10" : ""}`;
  el.innerHTML = `
    <svg viewBox="0 0 32 42" class="h-full w-full" aria-hidden="true">
      <path d="M16 1C7.7 1 1 7.6 1 15.8 1 27 16 41 16 41s15-14 15-25.2C31 7.6 24.3 1 16 1z" fill="${selected ? C.mariner : C.biscay}" stroke="#fff" stroke-width="2"/>
    </svg>
    <span class="absolute inset-x-0 top-[7px] text-center font-display text-sm font-bold text-white">${h.number}</span>`;
  return el;
}

function areaLabelElement(h: NumberedHuddle, selected: boolean) {
  const el = document.createElement("button");
  el.type = "button";
  el.title = h.name;
  el.setAttribute("aria-label", `Show ${h.name} on the map`);
  el.className = [
    "cursor-pointer whitespace-nowrap rounded-md px-2 py-0.5 font-display text-sm font-bold shadow",
    selected ? "z-10 bg-mariner text-white" : "bg-white text-jaguar",
  ].join(" ");
  el.textContent = `${h.number} · ${h.neighborhood}`;
  return el;
}

export default function HuddleMap({ huddles, selectedId, focusRequest, onSelect }: HuddleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(11);

  // Create the map once
  useEffect(() => {
    let cancelled = false;
    let map: maplibregl.Map | undefined;

    fetch(STYLE_URL)
      .then((res) => res.json())
      .then((style: StyleSpecification) => {
        if (cancelled || !containerRef.current) return;
        map = new maplibregl.Map({
          container: containerRef.current,
          style: brandStyle(style),
          center: COLUMBUS,
          zoom: 11,
          minZoom: MIN_ZOOM,
          maxZoom: MAX_ZOOM,
          // Ctrl/⌘ + scroll to zoom on desktop, two fingers to pan on phones,
          // so the map never traps normal page scrolling. Shows a hint when needed.
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          attributionControl: { compact: true },
        });
        map.touchZoomRotate.disableRotation();
        map.on("zoom", () => setZoom(map!.getZoom()));

        map.on("load", () => {
          map!.addSource("area", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          map!.addLayer({
            id: "area-fill",
            type: "fill",
            source: "area",
            minzoom: AREA_ZOOM,
            // The selected huddle's area is stronger; the rest are lighter
            paint: { "fill-color": C.portage, "fill-opacity": ["case", ["get", "selected"], 0.4, 0.18] },
          });
          map!.addLayer({
            id: "area-outline",
            type: "line",
            source: "area",
            minzoom: AREA_ZOOM,
            paint: {
              "line-color": C.mariner,
              "line-width": ["case", ["get", "selected"], 2.5, 1.25],
              "line-opacity": ["case", ["get", "selected"], 1, 0.6],
            },
          });
          mapRef.current = map!;
          setReady(true);
        });
      })
      .catch((err) => console.error("Huddle map failed to load", err));

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  const showAreas = zoom >= AREA_ZOOM;

  // Every huddle's approximate area (the circle layers only draw from AREA_ZOOM in)
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    (map.getSource("area") as maplibregl.GeoJSONSource).setData({
      type: "FeatureCollection",
      features: huddles.map((h) => circlePolygon(h, h.id === selectedId)),
    });
  }, [ready, huddles, selectedId]);

  // Clicking a circle selects that huddle
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const onClick = (e: maplibregl.MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === "string") onSelect(id);
    };
    const onEnter = () => (map.getCanvas().style.cursor = "pointer");
    const onLeave = () => (map.getCanvas().style.cursor = "");
    map.on("click", "area-fill", onClick);
    map.on("mouseenter", "area-fill", onEnter);
    map.on("mouseleave", "area-fill", onLeave);
    return () => {
      map.off("click", "area-fill", onClick);
      map.off("mouseenter", "area-fill", onEnter);
      map.off("mouseleave", "area-fill", onLeave);
    };
  }, [ready, onSelect]);

  // Zoomed out: a pin per huddle. Zoomed in: a label in the middle of each circle instead.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;

    const markers = huddles.map((h) => {
      const selected = h.id === selectedId;
      const el = showAreas ? areaLabelElement(h, selected) : pinElement(h, selected);
      el.addEventListener("click", () => onSelect(h.id));
      return new maplibregl.Marker({ element: el, anchor: showAreas ? "center" : "bottom" })
        .setLngLat([h.approxLng, h.approxLat])
        .addTo(map);
    });

    return () => markers.forEach((m) => m.remove());
  }, [ready, huddles, selectedId, onSelect, showAreas]);

  // Framing: zoom in on the selected huddle until it shows as a circle, or show them all. Runs when the
  // map loads and on every click of a pin, circle or list card (focusRequest), even a repeat click.
  // Kept separate from the markers so crossing the pin/circle zoom doesn't move the map.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const selected = huddles.find((h) => h.id === selectedId);
    if (selected) focusHuddle(map, selected);
    else fitHuddles(map, huddles, 13);
    // selectedId is read here but deliberately not a dependency: focusRequest changes with every selection
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, huddles, focusRequest]);

  const showAll = useCallback(() => {
    if (mapRef.current) fitHuddles(mapRef.current, huddles, 11);
  }, [huddles]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />

      {/* Zoom controls */}
      <div className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-jaguar/10">
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={!ready || zoom >= MAX_ZOOM - 0.01}
          onClick={() => mapRef.current?.zoomIn()}
          className={controlButton}
        >
          <Plus aria-hidden="true" className="size-5" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={!ready || zoom <= MIN_ZOOM + 0.01}
          onClick={() => mapRef.current?.zoomOut()}
          className={`${controlButton} border-y border-gallery`}
        >
          <Minus aria-hidden="true" className="size-5" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          aria-label="Show all huddles"
          title="Show all huddles"
          disabled={!ready}
          onClick={showAll}
          className={controlButton}
        >
          <Expand aria-hidden="true" className="size-5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
