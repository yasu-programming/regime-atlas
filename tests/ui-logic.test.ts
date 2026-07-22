import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { topologyToFeatureCollection } from "../src/lib/topology";
import {
  countUniqueRegimes,
  formatRegimePeriod,
  getNextPlaybackYear,
  toggleEntitySelection,
} from "../src/lib/ui";
import type { RegimeData, RegimePeriod } from "../src/lib/types";

describe("topologyToFeatureCollection", () => {
  it("delta encoded arc と反転 arc を GeoJSON 座標へ復元する", () => {
    const topology = {
      type: "Topology",
      transform: { scale: [1, 1], translate: [0, 0] },
      arcs: [
        [[0, 0], [2, 0], [0, 2], [-2, 0], [0, -2]],
        [[2, 0], [1, 0]],
      ],
      objects: {
        world: {
          type: "GeometryCollection",
          geometries: [
            { type: "Polygon", arcs: [[0]], properties: { NAME: "Square" } },
            { type: "LineString", arcs: [-2], properties: { NAME: "Reverse" } },
          ],
        },
      },
    };

    const collection = topologyToFeatureCollection(topology);

    expect(collection.features[0].properties?.NAME).toBe("Square");
    expect(collection.features[0].geometry).toMatchObject({
      type: "Polygon",
      coordinates: [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]],
    });
    expect(collection.features[1].geometry).toMatchObject({
      type: "LineString",
      coordinates: [[3, 0], [2, 0]],
    });
  });

  it("実際の1960年スナップショットを NAME 付き GeoJSON に変換する", () => {
    const topology = JSON.parse(
      readFileSync("public/maps/world_1960.topo.json", "utf8")
    ) as unknown;

    const collection = topologyToFeatureCollection(topology);

    expect(collection.features.length).toBeGreaterThan(100);
    expect(collection.features.some((feature) => typeof feature.properties?.NAME === "string"))
      .toBe(true);
    expect(["Polygon", "MultiPolygon"]).toContain(collection.features[0].geometry.type);
  });
});

describe("countUniqueRegimes", () => {
  it("NAME を重複除去してから体制別に集計する", () => {
    const data: RegimeData = {
      France: { periods: [{ from: 1917, to: null, regime: "capitalist" }] },
      USSR: { periods: [{ from: 1922, to: 1991, regime: "socialist" }] },
    };

    expect(countUniqueRegimes(["France", "France", "USSR", "Atlantis", null], data, 1960)).toEqual({
      socialist: 1,
      capitalist: 1,
      other: 1,
    });
  });
});

describe("UI helpers", () => {
  it("期間を日本語の表示文言へ整形する", () => {
    const period: RegimePeriod = { from: 1949, to: null, regime: "socialist" };
    expect(formatRegimePeriod(period)).toBe("1949年〜現在: 社会主義");
  });

  it("選択中のエンティティを再選択すると解除する", () => {
    expect(toggleEntitySelection("China", "China")).toBeNull();
    expect(toggleEntitySelection("China", "France")).toBe("France");
  });

  it("自動再生は最大年を超えない", () => {
    expect(getNextPlaybackYear(1960)).toBe(1961);
    expect(getNextPlaybackYear(2026)).toBe(2026);
  });
});
