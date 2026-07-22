import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";

const MAP_DIR = "public/maps";
const files = readdirSync(MAP_DIR)
  .filter((name) => /^world_\d+\.topo\.json$/.test(name))
  .sort();
const entities = {};
const all = new Set();

for (const file of files) {
  const year = file.match(/^world_(\d+)\.topo\.json$/)[1];
  const topology = JSON.parse(readFileSync(`${MAP_DIR}/${file}`, "utf8"));
  const object = topology.objects[Object.keys(topology.objects)[0]];
  const geojson = feature(topology, object);
  const names = [...new Set(
    geojson.features
      .map((item) => item.properties?.NAME)
      .filter((name) => typeof name === "string" && name.length > 0)
  )].sort();
  entities[year] = names;
  names.forEach((name) => all.add(name));
}

entities.all = [...all].sort();
mkdirSync("data-work", { recursive: true });
writeFileSync("data-work/entities.json", `${JSON.stringify(entities, null, 2)}\n`);
console.log(`Wrote ${entities.all.length} unique entity names.`);
