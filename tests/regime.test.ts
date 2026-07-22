import { describe, it, expect } from "vitest";
import { getSnapshotYear, getRegime } from "../src/lib/regime";
import type { RegimeData } from "../src/lib/types";

describe("getSnapshotYear", () => {
  it.each([
    [1917, 1920], [1929, 1920], [1930, 1930], [1937, 1930],
    [1938, 1938], [1944, 1938], [1945, 1945], [1959, 1945],
    [1960, 1960], [1991, 1960], [1992, 1994], [1999, 1994],
    [2000, 2000], [2009, 2000], [2010, 2010], [2026, 2010],
  ])("%i -> %i", (year, snapshot) => {
    expect(getSnapshotYear(year)).toBe(snapshot);
  });
});

const data: RegimeData = {
  "Soviet Union": { periods: [{ from: 1922, to: 1991, regime: "socialist" }] },
  "France": { periods: [{ from: 1917, to: null, regime: "capitalist" }] },
  "Nowhere": { periods: [] },
};

describe("getRegime", () => {
  it("期間内は該当する体制を返す（境界含む）", () => {
    expect(getRegime(data, "Soviet Union", 1922)).toBe("socialist");
    expect(getRegime(data, "Soviet Union", 1991)).toBe("socialist");
  });
  it("to: null は現在まで続く", () => {
    expect(getRegime(data, "France", 2026)).toBe("capitalist");
  });
  it("期間外・periods 空・未知の名前は other", () => {
    expect(getRegime(data, "Soviet Union", 1921)).toBe("other");
    expect(getRegime(data, "Soviet Union", 1992)).toBe("other");
    expect(getRegime(data, "Nowhere", 1950)).toBe("other");
    expect(getRegime(data, "Atlantis", 1950)).toBe("other");
  });
});
