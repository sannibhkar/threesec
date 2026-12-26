"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { sound } from "@/lib/sound";
import type { RetentionPoint } from "@/lib/types";
import { InfoTooltip } from "./InfoTooltip";

interface RetentionChartProps {
  data: RetentionPoint[];
  killTimestamp: number;
  killWord: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RetentionPoint }>;
}

function RetentionTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  const lift = pt.rebuiltRetention - pt.originalRetention;

  return (
    <div className="max-w-[270px] rounded-xl p-3 shadow-2xl bg-white/95 dark:bg-[#0d1424]/95 border border-slate-200 dark:border-white/15 backdrop-blur-xl text-xs space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono font-bold text-slate-900 dark:text-white">
          {pt.second}s · {pt.label}
        </span>
        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold shrink-0">
          {lift >= 0 ? `+${lift}%` : `${lift}%`} lift
        </span>
      </div>
      <div className="flex items-center gap-3 font-mono text-[11px]">
        <span className="text-rose-500">Orig: {pt.originalRetention}%</span>
        <span className="text-emerald-500">Rebuilt: {pt.rebuiltRetention}%</span>
      </div>
      {pt.dipReason && (
        <p className="text-[11px] text-rose-600/90 dark:text-rose-300/90 leading-snug">
          <strong>Dip:</strong> {pt.dipReason}
        </p>
      )}
      {pt.recoveryNote && (
        <p className="text-[11px] text-emerald-700/90 dark:text-emerald-300/90 leading-snug">
          <strong>Fix:</strong> {pt.recoveryNote}
        </p>
      )}
    </div>
  );
}

export function RetentionChart({
  data,
  killTimestamp,
  killWord,
}: RetentionChartProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(() =>
    Math.min(1, Math.max(0, data.length - 1))
  );

  if (!data || data.length === 0) return null;

  const activePoint = data[selectedIdx] ?? data[0];
  const avgLift = Math.round(
    data.reduce((acc, d) => acc + (d.rebuiltRetention - d.originalRetention), 0) /
      data.length
  );

  // Snap kill marker to closest data point
  const chartData = data.map((d) => ({
    ...d,
    axisLabel: `${Math.round(d.second * 10) / 10}s`,
  }));
  const closestKill = chartData.reduce((prev, curr) =>
    Math.abs(curr.second - killTimestamp) < Math.abs(prev.second - killTimestamp)
      ? curr
      : prev
  );
  const killIdx = chartData.findIndex((d) => d.second === closestKill.second);
  const killLabelAnchor =
    killIdx <= 1 ? "start" : killIdx >= chartData.length - 2 ? "end" : "middle";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Before vs. After Retention Curve
            </h3>
            <InfoTooltip term="hold_rate" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Projected audience hold from 0s hook through ending CTA
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-rose-500">
            <span className="w-2.5 h-0.5 rounded-full bg-rose-500" />
            Original
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-500">
            <span className="w-2.5 h-0.5 rounded-full bg-emerald-500" />
            Rebuilt
          </span>
          <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/12 text-rose-600 dark:text-rose-300 border border-rose-500/25">
            Swipe @{killTimestamp.toFixed(1)}s: &ldquo;{killWord}&rdquo;
          </span>
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
            +{Math.max(0, avgLift)}% avg hold
          </span>
        </div>
      </div>

      {/* Chart Container */}
      <div className="w-full h-[255px] sm:h-[275px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 24, right: 18, left: -12, bottom: 4 }}
            onClick={(state) => {
              if (state && typeof state.activeTooltipIndex === "number") {
                sound.playTick(1.0 + state.activeTooltipIndex * 0.04);
                setSelectedIdx(state.activeTooltipIndex);
              }
            }}
          >
            <CartesianGrid
              strokeDasharray="3 4"
              stroke="rgba(148,163,184,0.18)"
              vertical={false}
            />
            <XAxis
              dataKey="axisLabel"
              tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "var(--font-mono)" }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={16}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "var(--font-mono)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<RetentionTooltip />} />
            <ReferenceLine
              x={closestKill.axisLabel}
              stroke="#f43f5e"
              strokeDasharray="4 4"
              strokeOpacity={0.8}
              label={{
                value: "Kill Zone",
                position: "top",
                textAnchor: killLabelAnchor,
                fill: "#f43f5e",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
            <Line
              type="linear"
              dataKey="originalRetention"
              stroke="#f43f5e"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#f43f5e", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#f43f5e", stroke: "#fff", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="rebuiltRetention"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 3.5, fill: "#10b981", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#10b981", stroke: "#fff", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Clickable Timestamp Markers (great for mobile & touch) */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {chartData.map((pt, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={`${pt.second}-${idx}`}
                type="button"
                onClick={() => {
                  sound.playTick(0.95 + idx * 0.04);
                  setSelectedIdx(idx);
                }}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border transition-all shrink-0 cursor-pointer ${
                  active
                    ? "bg-indigo-500 text-white border-indigo-400 shadow-sm shadow-indigo-500/30"
                    : "bg-slate-100/70 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:border-indigo-400/50"
                }`}
              >
                {pt.axisLabel}
              </button>
            );
          })}
        </div>

        <motion.div
          key={selectedIdx}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl p-3 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-rose-500 font-semibold block mb-0.5">
              Original @ {activePoint.second}s · {activePoint.label} ({activePoint.originalRetention}%)
            </span>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {activePoint.dipReason || "Baseline attention point."}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold block mb-0.5">
              Rebuilt @ {activePoint.second}s · {activePoint.label} ({activePoint.rebuiltRetention}%)
            </span>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {activePoint.recoveryNote || "Improved pacing maintains viewer grip."}
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
