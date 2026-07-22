"use client";

import { useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import regimesJson from "../data/regimes.json";
import { getRegime, getSnapshotYear } from "../lib/regime";
import { topologyToFeatureCollection } from "../lib/topology";
import {
  REGIME_COLORS,
  REGIME_LABELS,
  type RegimeData,
} from "../lib/types";
import { toggleEntitySelection } from "../lib/ui";
import { useSnapshot } from "../lib/useSnapshot";

const regimes = regimesJson as RegimeData;
const PROJECTION_CONFIG = { scale: 145 };

interface WorldMapProps {
  year: number;
  selectedEntity: string | null;
  onSelect: (name: string | null) => void;
}

export function WorldMap({ year, selectedEntity, onSelect }: WorldMapProps) {
  const snapshotYear = getSnapshotYear(year);
  const { data, error, retry } = useSnapshot(snapshotYear);
  const geography = useMemo(
    () => (data ? topologyToFeatureCollection(data) : null),
    [data]
  );

  if (error) {
    return (
      <div className="flex min-h-[22rem] flex-col items-center justify-center gap-4 rounded-xl bg-slate-100 p-6 text-center">
        <p className="text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={retry}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          再試行
        </button>
      </div>
    );
  }

  if (!geography) {
    return (
      <div className="flex min-h-[22rem] items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-600">
        地図を読み込んでいます…
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-sky-50 shadow-inner">
      <ComposableMap
        aria-label={`${year}年の世界地図`}
        className="h-auto w-full"
        height={450}
        projection="geoNaturalEarth1"
        projectionConfig={PROJECTION_CONFIG}
      >
        <ZoomableGroup minZoom={1} maxZoom={8}>
          <Geographies geography={geography}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const rawName = geo.properties?.NAME;
                const entityName = typeof rawName === "string" ? rawName : null;
                const regime = entityName ? getRegime(regimes, entityName, year) : "other";
                const displayName = entityName
                  ? regimes[entityName]?.nameJa ?? entityName
                  : "名称不明";
                const selected = entityName === selectedEntity;
                const tooltip = `${displayName}: ${REGIME_LABELS[regime]}`;

                return (
                  <g key={geo.rsmKey}>
                    <title>{tooltip}</title>
                    <Geography
                      geography={geo}
                      fill={REGIME_COLORS[regime]}
                      stroke={selected ? "#111827" : "#ffffff"}
                      strokeWidth={selected ? 0.8 : 0.3}
                      aria-label={tooltip}
                      aria-pressed={selected}
                      role={entityName ? "button" : undefined}
                      onClick={() => {
                        if (entityName) {
                          onSelect(toggleEntitySelection(selectedEntity, entityName));
                        }
                      }}
                      style={{
                        default: { outline: "none", transition: "filter 150ms ease" },
                        hover: {
                          cursor: entityName ? "pointer" : "default",
                          filter: "brightness(1.15)",
                          outline: "none",
                        },
                        pressed: { filter: "brightness(0.95)", outline: "none" },
                      }}
                    />
                  </g>
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
