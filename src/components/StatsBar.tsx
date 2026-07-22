"use client";

import { useMemo } from "react";
import regimesJson from "../data/regimes.json";
import { getSnapshotYear } from "../lib/regime";
import { topologyToFeatureCollection } from "../lib/topology";
import { REGIME_COLORS, type Regime, type RegimeData } from "../lib/types";
import { countUniqueRegimes } from "../lib/ui";
import { useSnapshot } from "../lib/useSnapshot";

const regimes = regimesJson as RegimeData;
const REGIME_ORDER: Regime[] = ["socialist", "capitalist", "other"];

interface StatsBarProps {
  year: number;
}

export function StatsBar({ year }: StatsBarProps) {
  const { data, error, retry } = useSnapshot(getSnapshotYear(year));
  const counts = useMemo(() => {
    if (!data) return null;
    const collection = topologyToFeatureCollection(data);
    const names = collection.features.map((item) => {
      const name = item.properties?.NAME;
      return typeof name === "string" ? name : null;
    });
    return countUniqueRegimes(names, regimes, year);
  }, [data, year]);

  if (error) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-xl bg-white p-4 text-sm shadow-sm">
        <span className="text-red-700">統計を読み込めませんでした。</span>
        <button type="button" onClick={retry} className="font-semibold underline underline-offset-4">
          再試行
        </button>
      </div>
    );
  }

  if (!counts) {
    return (
      <div className="rounded-xl bg-white p-4 text-center text-sm text-slate-500 shadow-sm">
        統計を集計しています…
      </div>
    );
  }

  const total = REGIME_ORDER.reduce((sum, regime) => sum + counts[regime], 0);
  const summary = `社会主義 ${counts.socialist}・資本主義 ${counts.capitalist}・その他 ${counts.other}`;

  return (
    <section aria-label={`${year}年の体制別統計`} className="rounded-xl bg-white p-4 shadow-sm">
      <p className="mb-2 text-center text-sm font-semibold text-slate-700">{summary}</p>
      <div
        role="img"
        aria-label={summary}
        className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200"
      >
        {REGIME_ORDER.map((regime) => (
          <span
            key={regime}
            title={`${regime}: ${counts[regime]}`}
            style={{
              backgroundColor: REGIME_COLORS[regime],
              width: total === 0 ? "0%" : `${(counts[regime] / total) * 100}%`,
            }}
          />
        ))}
      </div>
    </section>
  );
}
