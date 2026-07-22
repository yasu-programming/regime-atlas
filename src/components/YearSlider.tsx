"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { MAX_YEAR, MIN_YEAR } from "../lib/types";
import { getNextPlaybackYear } from "../lib/ui";

interface YearSliderProps {
  year: number;
  onChange: (year: number) => void;
}

export function YearSlider({ year, onChange }: YearSliderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const yearRef = useRef(year);

  useEffect(() => {
    yearRef.current = year;
    if (year >= MAX_YEAR) setIsPlaying(false);
  }, [year]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const nextYear = getNextPlaybackYear(yearRef.current);
      yearRef.current = nextYear;
      onChange(nextYear);
      if (nextYear >= MAX_YEAR) setIsPlaying(false);
    }, 200);
    return () => window.clearInterval(interval);
  }, [isPlaying, onChange]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(event.target.value));
  };

  return (
    <section aria-label="表示年の操作" className="rounded-xl bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label={isPlaying ? "年の自動再生を停止" : "年を自動再生"}
          disabled={year >= MAX_YEAR}
          onClick={() => setIsPlaying((current) => !current)}
          className="min-w-24 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          {isPlaying ? "⏸ 停止" : "▶ 再生"}
        </button>
        <output htmlFor="year-slider" className="min-w-28 text-center text-3xl font-bold tabular-nums">
          {year}年
        </output>
      </div>
      <input
        id="year-slider"
        type="range"
        min={MIN_YEAR}
        max={MAX_YEAR}
        value={year}
        onChange={handleChange}
        className="h-2 w-full cursor-pointer accent-slate-900"
      />
      <div className="mt-1 flex justify-between text-xs text-slate-500">
        <span>{MIN_YEAR}</span>
        <span>{MAX_YEAR}</span>
      </div>
    </section>
  );
}
