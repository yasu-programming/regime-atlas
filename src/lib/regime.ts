import type { Regime, RegimeData, SnapshotYear } from "./types";
export function getSnapshotYear(year: number): SnapshotYear {
  if (year <= 1929) return 1920;
  if (year <= 1937) return 1930;
  if (year <= 1944) return 1938;
  if (year <= 1959) return 1945;
  if (year <= 1991) return 1960;
  if (year <= 1999) return 1994;
  if (year <= 2009) return 2000;
  return 2010;
}
export function getRegime(data: RegimeData, entityName: string, year: number): Regime {
  const entry = data[entityName];
  if (!entry) return "other";
  const period = entry.periods.find(
    (p) => year >= p.from && (p.to === null || year <= p.to)
  );
  return period?.regime ?? "other";
}
