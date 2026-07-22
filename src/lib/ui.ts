import { getRegime } from "./regime";
import {
  MAX_YEAR,
  REGIME_LABELS,
  type Regime,
  type RegimeData,
  type RegimePeriod,
} from "./types";

export type RegimeCounts = Record<Regime, number>;

export function countUniqueRegimes(
  names: Array<string | null | undefined>,
  data: RegimeData,
  year: number
): RegimeCounts {
  const uniqueNames = new Set(
    names.filter((name): name is string => typeof name === "string" && name.length > 0)
  );
  const counts: RegimeCounts = { socialist: 0, capitalist: 0, other: 0 };
  for (const name of uniqueNames) counts[getRegime(data, name, year)] += 1;
  return counts;
}

export function formatRegimePeriod(period: RegimePeriod): string {
  return `${period.from}年〜${period.to ?? "現在"}: ${REGIME_LABELS[period.regime]}`;
}

export function toggleEntitySelection(
  selectedEntity: string | null,
  clickedEntity: string
): string | null {
  return selectedEntity === clickedEntity ? null : clickedEntity;
}

export function getNextPlaybackYear(year: number): number {
  return Math.min(year + 1, MAX_YEAR);
}
