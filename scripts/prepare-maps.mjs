import { execSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const SNAPSHOTS = [1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010];
const RAW_DIR = "data-work/raw";
const OUTPUT_DIR = "public/maps";

mkdirSync(RAW_DIR, { recursive: true });
mkdirSync(OUTPUT_DIR, { recursive: true });

for (const y of SNAPSHOTS) {
  const rawPath = `${RAW_DIR}/world_${y}.geojson`;
  const outputPath = `${OUTPUT_DIR}/world_${y}.topo.json`;

  if (!existsSync(rawPath)) {
    const url =
      `https://raw.githubusercontent.com/aourednik/` +
      `historical-basemaps/master/geojson/world_${y}.geojson`;
    console.log(`Downloading ${url}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to download world_${y}: ${response.status}`);
    }
    writeFileSync(rawPath, Buffer.from(await response.arrayBuffer()));
  } else {
    console.log(`Using cached ${rawPath}`);
  }

  execSync(
    `npx mapshaper data-work/raw/world_${y}.geojson ` +
      `-simplify 15% keep-shapes -clean ` +
      `-filter-fields NAME ` +
      `-o format=topojson precision=0.01 public/maps/world_${y}.topo.json`,
    { stdio: "inherit" }
  );
}
