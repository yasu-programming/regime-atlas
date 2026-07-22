import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Objects, Topology } from "topojson-specification";

function isTopology(value: unknown): value is Topology<Objects<GeoJsonProperties>> {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Topology>;
  return (
    candidate.type === "Topology" &&
    Array.isArray(candidate.arcs) &&
    !!candidate.objects &&
    typeof candidate.objects === "object"
  );
}

export function topologyToFeatureCollection(
  value: unknown
): FeatureCollection<Geometry, GeoJsonProperties> {
  if (!isTopology(value)) throw new Error("Invalid TopoJSON topology");

  const object = Object.values(value.objects)[0];
  if (!object) throw new Error("TopoJSON object is empty");

  const result = feature(value, object);
  if (result.type === "FeatureCollection") return result;
  return { type: "FeatureCollection", features: [result] };
}
