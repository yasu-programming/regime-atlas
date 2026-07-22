export type Regime = "socialist" | "capitalist" | "other";
export interface RegimePeriod { from: number; to: number | null; regime: Regime; note?: string; }
export interface RegimeEntry { nameJa?: string; periods: RegimePeriod[]; }
export type RegimeData = Record<string, RegimeEntry>;
export const MIN_YEAR = 1917;
export const MAX_YEAR = 2026;
export const SNAPSHOT_YEARS = [1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010] as const;
export type SnapshotYear = (typeof SNAPSHOT_YEARS)[number];
export const REGIME_COLORS: Record<Regime, string> = {
  socialist: "#c0392b", capitalist: "#2e6da4", other: "#b0b0b0",
};
export const REGIME_LABELS: Record<Regime, string> = {
  socialist: "社会主義", capitalist: "資本主義", other: "植民地・その他",
};
