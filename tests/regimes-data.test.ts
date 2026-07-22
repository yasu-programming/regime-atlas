import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import regimes from "../src/data/regimes.json";
import type { RegimeData } from "../src/lib/types";

const data = regimes as RegimeData;
const entities = JSON.parse(readFileSync("data-work/entities.json", "utf8"));

describe("regimes.json", () => {
  it("全スナップショットの全 NAME がキーとして存在する", () => {
    const missing = entities.all.filter((n: string) => !(n in data));
    expect(missing).toEqual([]);
  });
  it("periods が妥当（from<=to、3値、重複なし）", () => {
    for (const [name, entry] of Object.entries(data)) {
      const sorted = [...entry.periods].sort((a, b) => a.from - b.from);
      for (let i = 0; i < sorted.length; i++) {
        const p = sorted[i];
        expect(["socialist", "capitalist", "other"], name).toContain(p.regime);
        if (p.to !== null) expect(p.from, name).toBeLessThanOrEqual(p.to);
        if (i > 0) {
          const prev = sorted[i - 1];
          expect(prev.to, `${name}: 期間重複`).not.toBeNull();
          expect(prev.to!, `${name}: 期間重複`).toBeLessThan(p.from);
        }
      }
    }
  });
});
