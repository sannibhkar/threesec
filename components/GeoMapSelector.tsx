"use client";

import React, { useMemo, useState } from "react";
import { geoMercator, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldData from "world-atlas/countries-110m.json";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Compass, Globe2, MapPin, Sparkles } from "lucide-react";
import {
  GEO_BY_ISO,
  GEO_MARKETS,
  INDIA_REGIONS,
  formatCurrency,
  getEffectiveGeoBenchmarks,
} from "@/lib/geo";
import { sound } from "@/lib/sound";
import type { GeoId, GeoMarket, IndiaRegionId } from "@/lib/types";
import { InfoTooltip } from "./InfoTooltip";

interface GeoMapSelectorProps {
  geoId: GeoId;
  onGeoChange: (id: GeoId) => void;
  indiaRegionId: IndiaRegionId;
  onIndiaRegionChange: (id: IndiaRegionId) => void;
  currencyMode: "inr" | "local";
  onCurrencyModeChange: (m: "inr" | "local") => void;
  defaultCollapsed?: boolean;
}

const WORLD_WIDTH = 640;
const WORLD_HEIGHT = 310;
const INDIA_WIDTH = 340;
const INDIA_HEIGHT = 310;

interface GeoFeature {
  type: "Feature";
  id?: string | number;
  geometry: GeoJSON.Geometry;
  properties: Record<string, unknown>;
}

export function GeoMapSelector({
  geoId,
  onGeoChange,
  indiaRegionId,
  onIndiaRegionChange,
  currencyMode,
  onCurrencyModeChange,
  defaultCollapsed = false,
}: GeoMapSelectorProps) {
  const [expanded, setExpanded] = useState(!defaultCollapsed);
  const [mapView, setMapView] = useState<"world" | "india">("world");
  const [hoveredGeo, setHoveredGeo] = useState<GeoMarket | null>(null);

  const effective = getEffectiveGeoBenchmarks(geoId, indiaRegionId);

  const worldGeo = useMemo(() => {
    const topo = worldData as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topo, topo.objects.countries) as unknown as {
      features: GeoFeature[];
    };
    const projection = geoNaturalEarth1().fitExtent(
      [
        [8, 6],
        [WORLD_WIDTH - 8, WORLD_HEIGHT - 6],
      ],
      { type: "FeatureCollection", features: fc.features } as GeoJSON.FeatureCollection
    );
    const pathGen = geoPath().projection(projection);
    const paths = fc.features.map((f, idx) => {
      const iso = f.id !== undefined ? String(f.id).padStart(3, "0") : "";
      const market = GEO_BY_ISO[iso] ?? null;
      return {
        key: iso || `country-${idx}`,
        d: pathGen(f as GeoJSON.Feature) || "",
        market,
      };
    });
    const pins = GEO_MARKETS.map((m) => {
      const pt = projection(m.coordinates);
      return pt ? { market: m, x: pt[0], y: pt[1] } : null;
    }).filter(Boolean) as Array<{ market: GeoMarket; x: number; y: number }>;

    const indiaFeature = fc.features.find(
      (f) => String(f.id ?? "").padStart(3, "0") === "356"
    );
    return { paths, pins, indiaFeature };
  }, []);

  const indiaZoom = useMemo(() => {
    if (!worldGeo.indiaFeature) return null;
    const proj = geoMercator().fitExtent(
      [
        [28, 18],
        [INDIA_WIDTH - 28, INDIA_HEIGHT - 18],
      ],
      worldGeo.indiaFeature as GeoJSON.Feature
    );
    const pathGen = geoPath().projection(proj);
    const outline = pathGen(worldGeo.indiaFeature as GeoJSON.Feature) || "";
    const regionPins = INDIA_REGIONS.map((r) => {
      const pt = proj(r.coordinates);
      return pt ? { region: r, x: pt[0], y: pt[1] } : null;
    }).filter(Boolean) as Array<{
      region: (typeof INDIA_REGIONS)[number];
      x: number;
      y: number;
    }>;
    return { outline, regionPins };
  }, [worldGeo.indiaFeature]);

  const previewMarket = hoveredGeo ?? effective.geo;

  return (
    <div className="glass-panel rounded-2xl p-3.5 space-y-3">
      {/* Compact Header (always visible, toggles map!) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            sound.playTick(1.02);
            setExpanded((v) => !v);
          }}
          className="flex items-center gap-2 text-left cursor-pointer group"
        >
          <Globe2 className="w-4 h-4 text-cyan-500 shrink-0" />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
              {effective.displayLabel}
            </span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/12 text-indigo-600 dark:text-indigo-300">
              AI {effective.geo.aiSearchAdoptionPct}%
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-400 group-hover:text-indigo-400 font-medium">
              {expanded ? "Hide map" : "Map"}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  expanded ? "rotate-180" : ""
                }`}
              />
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          {expanded && (
            <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  sound.playTick(0.95);
                  setMapView("world");
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                  mapView === "world"
                    ? "bg-indigo-500 text-white"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Global
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playTick(1.1);
                  onGeoChange("IN");
                  setMapView("india");
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                  mapView === "india"
                    ? "bg-emerald-500 text-white"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                India
              </button>
            </div>
          )}

          {/* Currency Display Toggle */}
          <button
            type="button"
            onClick={() => {
              sound.playTick(1.12);
              onCurrencyModeChange(currencyMode === "inr" ? "local" : "inr");
            }}
            className="px-2 py-1 rounded-lg text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-200 hover:border-indigo-400/50 cursor-pointer"
            title="Switch currency display"
          >
            {currencyMode === "inr" ? "₹ INR" : effective.geo.currencyCode}
          </button>
        </div>
      </div>

      {/* Collapsible Map + Benchmarks */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden space-y-3"
          >

      {/* Interactive Map Canvas */}
      <div className="relative rounded-xl overflow-hidden bg-slate-950/[0.04] dark:bg-[#050811] border border-slate-200/80 dark:border-white/[0.08]">
        <AnimatePresence mode="wait">
          {mapView === "world" ? (
            <motion.div
              key="world-map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <svg
                viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
                className="w-full h-auto max-h-[210px] block"
                role="img"
                aria-label="Interactive world map for selecting target advertising market"
              >
                {/* Landmass paths */}
                <g>
                  {worldGeo.paths.map((item) => {
                    const isSelected = item.market?.id === geoId;
                    const isHovered = item.market?.id === hoveredGeo?.id;
                    const clickable = Boolean(item.market);
                    return (
                      <path
                        key={item.key}
                        d={item.d}
                        onClick={() => {
                          if (!item.market) return;
                          sound.playTick(1.08);
                          onGeoChange(item.market.id);
                        }}
                        onMouseEnter={() => {
                          if (item.market) setHoveredGeo(item.market);
                        }}
                        onMouseLeave={() => setHoveredGeo(null)}
                        className={`transition-colors duration-200 ${
                          clickable ? "cursor-pointer" : ""
                        }`}
                        fill={
                          isSelected
                            ? "#6366f1"
                            : isHovered
                              ? "#22d3ee"
                              : item.market
                                ? "rgba(99, 102, 241, 0.26)"
                                : "rgba(148, 163, 184, 0.16)"
                        }
                        stroke={
                          isSelected
                            ? "#a5b4fc"
                            : "rgba(148, 163, 184, 0.28)"
                        }
                        strokeWidth={isSelected ? 1.1 : 0.45}
                      />
                    );
                  })}
                </g>

                {/* Glowing Market Pins */}
                <g>
                  {worldGeo.pins.map(({ market, x, y }) => {
                    const active = market.id === geoId;
                    return (
                      <g
                        key={market.id}
                        transform={`translate(${x},${y})`}
                        onClick={() => {
                          sound.playTick(1.12);
                          onGeoChange(market.id);
                        }}
                        onMouseEnter={() => setHoveredGeo(market)}
                        onMouseLeave={() => setHoveredGeo(null)}
                        className="cursor-pointer"
                      >
                        {active && (
                          <circle
                            r="11"
                            fill="#10b981"
                            opacity="0.28"
                          >
                            <animate
                              attributeName="r"
                              values="5;14;5"
                              dur="2s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.55;0;0.55"
                              dur="2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}
                        <circle
                          r={active ? 4.8 : 3.2}
                          fill={active ? "#10b981" : "#38bdf8"}
                          stroke="#ffffff"
                          strokeWidth={active ? 1.5 : 0.9}
                        />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Floating Active Market Pill */}
              <div className="absolute bottom-2 left-2 right-2 sm:right-auto pointer-events-none flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-[#0b1120]/90 border border-slate-200 dark:border-white/15 backdrop-blur-md text-[11px]">
                <span>{previewMarket.flag}</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {previewMarket.name}
                </span>
                <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-300">
                  AI Search {previewMarket.aiSearchAdoptionPct}%
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="india-map"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 p-2"
            >
              <div className="sm:col-span-6 flex items-center justify-center">
                {indiaZoom && (
                  <svg
                    viewBox={`0 0 ${INDIA_WIDTH} ${INDIA_HEIGHT}`}
                    className="w-full max-w-[230px] h-auto"
                    role="img"
                    aria-label="Interactive India city-tier map"
                  >
                    <path
                      d={indiaZoom.outline}
                      fill="rgba(16, 185, 129, 0.16)"
                      stroke="#10b981"
                      strokeWidth="1.4"
                    />
                    {indiaZoom.regionPins.map(({ region, x, y }) => {
                      const active = region.id === indiaRegionId;
                      return (
                        <g
                          key={region.id}
                          transform={`translate(${x},${y})`}
                          onClick={() => {
                            sound.playTick(1.1);
                            onGeoChange("IN");
                            onIndiaRegionChange(region.id);
                          }}
                          className="cursor-pointer"
                        >
                          {active && (
                            <circle r="13" fill="#6366f1" opacity="0.3">
                              <animate
                                attributeName="r"
                                values="6;15;6"
                                dur="1.8s"
                                repeatCount="indefinite"
                              />
                              <animate
                                attributeName="opacity"
                                values="0.6;0;0.6"
                                dur="1.8s"
                                repeatCount="indefinite"
                              />
                            </circle>
                          )}
                          <circle
                            r={active ? 6 : 4.2}
                            fill={active ? "#6366f1" : "#10b981"}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                          />
                          <text
                            y={active ? -10 : -8}
                            textAnchor="middle"
                            fill={active ? "#818cf8" : "#94a3b8"}
                            fontSize="11"
                            fontWeight="700"
                            fontFamily="var(--font-mono)"
                          >
                            {region.label.split(" ")[0]}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>

              <div className="sm:col-span-6 space-y-1.5 pr-1">
                {INDIA_REGIONS.map((r) => {
                  const active = indiaRegionId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        sound.playTick(1.06);
                        onGeoChange("IN");
                        onIndiaRegionChange(r.id);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-800 dark:text-emerald-200"
                          : "bg-white/60 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-emerald-400/40"
                      }`}
                    >
                      <span className="truncate">
                        <strong className="font-semibold">{r.label}</strong>{" "}
                        <span className="opacity-70 text-[10px]">{r.tierLabel}</span>
                      </span>
                      <span className="font-mono text-[10px] shrink-0 opacity-85">
                        {r.cpmMultiplier.toFixed(2)}× CPM
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Global Market Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {GEO_MARKETS.map((m) => {
          const active = m.id === geoId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                sound.playTick(1.04);
                onGeoChange(m.id);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium border shrink-0 transition-all cursor-pointer inline-flex items-center gap-1 ${
                active
                  ? "bg-indigo-500/15 border-indigo-500/45 text-indigo-700 dark:text-indigo-200"
                  : "bg-slate-100/60 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:border-indigo-400/40"
              }`}
            >
              <span>{m.flag}</span>
              <span>{m.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Live Regional Benchmarks Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-lg p-2 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
          <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
            Meta CPM <InfoTooltip term="cpm" />
          </div>
          <p className="font-mono text-xs font-bold text-slate-900 dark:text-white mt-0.5">
            {formatCurrency(effective.cpmInr, effective.geo, currencyMode)}
          </p>
        </div>
        <div className="rounded-lg p-2 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
          <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
            Google CPC <InfoTooltip term="cpc" />
          </div>
          <p className="font-mono text-xs font-bold text-slate-900 dark:text-white mt-0.5">
            {formatCurrency(effective.googleCpcInr, effective.geo, currencyMode)}
          </p>
        </div>
        <div className="rounded-lg p-2 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
          <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
            LinkedIn CPC
          </div>
          <p className="font-mono text-xs font-bold text-slate-900 dark:text-white mt-0.5">
            {formatCurrency(effective.linkedinCpcInr, effective.geo, currencyMode)}
          </p>
        </div>
        <div className="rounded-lg p-2 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
          <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
            AI Search <InfoTooltip term="geo_aeo" />
          </div>
          <p className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-300 mt-0.5">
            {effective.geo.aiSearchAdoptionPct}% adoption
          </p>
        </div>
      </div>

      {/* Cultural Strategy Note */}
      <div className="rounded-lg px-2.5 py-2 bg-indigo-500/[0.06] border border-indigo-500/20 flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300">
        {effective.indiaReg ? (
          <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
        ) : (
          <Compass className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
        )}
        <p className="leading-snug">
          <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1">
            {effective.displayLabel} <Sparkles className="w-2.5 h-2.5 text-amber-400" />:
          </strong>{" "}
          {effective.culturalCue}
        </p>
      </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
