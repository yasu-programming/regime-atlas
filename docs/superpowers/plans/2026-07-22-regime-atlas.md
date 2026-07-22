# regime-atlas 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> 本プロジェクトでは実装ワーカーとして **Codex** を使用する（ユーザー指定）。

**Goal:** 年スライダーで歴史的国境の世界地図を体制（社会主義/資本主義/その他）で塗り分ける静的 Web アプリを構築し、Vercel にデプロイする。

**Architecture:** Next.js (App Router) の完全静的 SPA。historical-basemaps 由来の TopoJSON スナップショット 8 枚を `public/maps/` に同梱し、選択年に応じて 1 枚を fetch して react-simple-maps で描画。体制判定は `regimes.json` + 純粋関数 `getRegime`。

**Tech Stack:** Next.js 15 / React 19 / TypeScript / Tailwind CSS / react-simple-maps@3 / Vitest / mapshaper（データ前処理）

**仕様書:** `docs/superpowers/specs/2026-07-22-regime-atlas-design.md`（要件の正）

## Global Constraints

- 年範囲: **1917〜2026**（`MIN_YEAR` / `MAX_YEAR` 定数）
- 体制 3 値: `"socialist" | "capitalist" | "other"`
- 色: 社会主義 `#c0392b`、資本主義 `#2e6da4`、その他 `#b0b0b0`
- UI 言語は日本語。エンティティ名は `nameJa` 優先、なければ英語名
- サーバー処理なし（API Route 禁止）。全て静的生成
- ライセンス: リポジトリ全体 **GPL-3.0**（地図データが GPL-3.0 のため）
- react-simple-maps@3 は React 19 と peer 依存が衝突するため、リポジトリ直下に `.npmrc`（`legacy-peer-deps=true`）を置く（Vercel ビルドでも有効になる）
- コミットは Conventional Commits 形式（`feat:` / `test:` / `chore:` / `docs:`）で頻繁に行う

---

### Task 1: プロジェクト scaffold

**Files:**
- Create: Next.js 一式（`create-next-app`）、`.npmrc`、`LICENSE`、`vitest.config.ts`

**Interfaces:**
- Produces: `npm run dev` / `npm run build` / `npm run test` が動く土台

- [ ] **Step 1:** `/home/private/projects/regime-atlas` 直下に scaffold する。既存の `docs/` と `.git` を保持したまま:

```bash
cd /home/private/projects/regime-atlas
npx create-next-app@latest . --ts --tailwind --app --no-src-dir=false --src-dir --eslint --no-import-alias --use-npm --skip-install
echo "legacy-peer-deps=true" > .npmrc
npm install
```

（create-next-app が空でないディレクトリを拒否する場合は一時ディレクトリに生成して中身を移動する）

- [ ] **Step 2:** Vitest を導入:

```bash
npm install -D vitest
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
export default defineConfig({
  test: { include: ["tests/**/*.test.ts"] },
});
```

`package.json` の scripts に `"test": "vitest run"` を追加。

- [ ] **Step 3:** GPL-3.0 の全文を `LICENSE` に配置（https://www.gnu.org/licenses/gpl-3.0.txt）。
- [ ] **Step 4:** `npm run build` と `npm run test`（テスト 0 件で成功すること。`passWithNoTests` を設定してよい）を実行して成功を確認。
- [ ] **Step 5:** Commit: `chore: scaffold Next.js + Tailwind + Vitest (GPL-3.0)`

---

### Task 2: 地図データ前処理

**Files:**
- Create: `scripts/prepare-maps.mjs`, `scripts/list-entities.mjs`
- Create(生成物): `public/maps/world_{1920,1930,1938,1945,1960,1994,2000,2010}.topo.json`, `data-work/entities.json`

**Interfaces:**
- Produces: `public/maps/world_<snapshot>.topo.json`（TopoJSON、feature プロパティ `NAME` を保持）
- Produces: `data-work/entities.json` — 全スナップショットの NAME 一覧 `{ "<snapshot>": ["name", ...], "all": ["name", ...] }`

- [ ] **Step 1:** `npm install -D mapshaper topojson-client`
- [ ] **Step 2:** `scripts/prepare-maps.mjs` を作成。各スナップショットについて:
  1. `https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_<year>.geojson` をダウンロード（`data-work/raw/` にキャッシュ、既存ならスキップ）
  2. mapshaper で簡略化して TopoJSON 出力:

```js
import { execSync } from "node:child_process";
const SNAPSHOTS = [1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010];
// ダウンロード後:
execSync(
  `npx mapshaper data-work/raw/world_${y}.geojson ` +
  `-simplify 15% keep-shapes -clean ` +
  `-filter-fields NAME ` +
  `-o format=topojson precision=0.01 public/maps/world_${y}.topo.json`,
  { stdio: "inherit" }
);
```

- [ ] **Step 3:** `scripts/list-entities.mjs` を作成。`public/maps/*.topo.json` を読み、`topojson-client` の `feature()` で GeoJSON 化して全 `properties.NAME` を収集し `data-work/entities.json` に書き出す。
- [ ] **Step 4:** 両スクリプトを実行し、8 ファイルが生成され各 500KB 以下であること、`entities.json` に名前が入っていることを確認（500KB を超える場合は simplify 率を下げて調整）。
- [ ] **Step 5:** `data-work/raw/` は `.gitignore` に追加（生成物 `public/maps/` と `data-work/entities.json` はコミットする）。
- [ ] **Step 6:** Commit: `feat: add historical map snapshots and preparation scripts`

---

### Task 3: コアロジック（types + lookup 関数）【TDD】

**Files:**
- Create: `src/lib/types.ts`, `src/lib/regime.ts`
- Test: `tests/regime.test.ts`

**Interfaces:**
- Produces:

```ts
// src/lib/types.ts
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
// src/lib/regime.ts
export function getSnapshotYear(year: number): SnapshotYear;
export function getRegime(data: RegimeData, entityName: string, year: number): Regime;
```

- [ ] **Step 1:** 失敗するテストを書く（`tests/regime.test.ts`）:

```ts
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
```

- [ ] **Step 2:** `npm run test` → FAIL（モジュール未定義）を確認。
- [ ] **Step 3:** 実装:

```ts
// src/lib/regime.ts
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
```

- [ ] **Step 4:** `npm run test` → PASS を確認。
- [ ] **Step 5:** Commit: `feat: add regime lookup core logic`

---

### Task 4: 体制データセット `regimes.json`【データ検証テスト付き】

**Files:**
- Create: `src/data/regimes.json`
- Test: `tests/regimes-data.test.ts`

**Interfaces:**
- Consumes: `data-work/entities.json`（Task 2）、`RegimeData` 型（Task 3）
- Produces: `src/data/regimes.json` — **`data-work/entities.json` の全 NAME をキーとして網羅**する `RegimeData`

**分類基準（仕様書より）:** 「社会主義」= 政権が公式に社会主義/共産主義を掲げた国家（マルクス・レーニン主義政権および自称社会主義国家を含む）。西欧型社会民主主義は「資本主義」。植民地・無主地・南極などは `periods: []`（= other）または植民地期間を経て独立後の体制を記述。

- [ ] **Step 1:** データ検証テストを書く（`tests/regimes-data.test.ts`）:

```ts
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
```

- [ ] **Step 2:** `data-work/entities.json` の名前一覧を確認し、`regimes.json` を作成する。作成方針:
  1. まず全 NAME に対し `{ "periods": [{ "from": 1917, "to": null, "regime": "capitalist" }] }` をデフォルト生成するのではなく、**歴史知識に基づき分類**する。機械的デフォルトは植民地期を誤分類するため禁止。
  2. 社会主義期間を持つ国は下表を基準に個別記述（スナップショット上の実際の NAME 表記に合わせること）:

| エンティティ | 社会主義期間の目安 |
|---|---|
| ロシア/ソ連 | 1917–1991 |
| モンゴル | 1924–1992 |
| 中国 | 1949– |
| 北朝鮮 | 1948– |
| ベトナム（北/統一） | 1945–（南は 1976 統一まで資本主義） |
| ラオス | 1975– |
| カンボジア | 1975–1989 |
| キューバ | 1959– |
| 東ドイツ | 1949–1990 |
| ポーランド | 1945–1989 |
| チェコスロバキア | 1948–1989 |
| ハンガリー | 1949–1989 |
| ルーマニア | 1947–1989 |
| ブルガリア | 1946–1990 |
| ユーゴスラビア | 1945–1991 |
| アルバニア | 1944–1991 |
| アンゴラ | 1975–1991 |
| モザンビーク | 1975–1990 |
| エチオピア | 1974–1991 |
| 南イエメン | 1967–1990 |
| ソマリア | 1969–1991 |
| ベナン | 1975–1990 |
| コンゴ共和国 | 1969–1991 |
| アフガニスタン | 1978–1992 |
| ビルマ/ミャンマー | 1962–1988 |
| タンザニア | 1967–1985 |
| ギニア | 1958–1984 |
| マダガスカル | 1975–1992 |
| ブルキナファソ | 1983–1987 |
| セーシェル | 1977–1991 |
| グレナダ | 1979–1983 |
| アルジェリア | 1962–1989 |
| エジプト | 1961–1971 |
| シリア | 1963– |
| イラク | 1963–2003 |
| リビア | 1969–2011 |
| ニカラグア | 1979–1990 |

  3. 境界事例の判断（ニカラグア、アラブ社会主義諸国など）は README に注記する前提で `note` フィールドに根拠を書く。
  4. 植民地時代を持つ国は独立年から体制を記述し、それ以前は期間なし（= other）とする。ヨーロッパ・南北アメリカの一般的な資本主義国は `from: 1917`（または独立年）`to: null` の capitalist。
  5. 主要国（G20 + 上表の国）には `nameJa` を付ける。
- [ ] **Step 3:** `npm run test` → 全 PASS を確認（網羅性テストが通るまでデータを補完）。
- [ ] **Step 4:** Commit: `feat: add regime dataset covering all map entities`

---

### Task 5: 地図表示（WorldMap + Legend + データ取得フック）

**Files:**
- Create: `src/components/WorldMap.tsx`, `src/components/Legend.tsx`, `src/lib/useSnapshot.ts`
- Modify: `src/app/page.tsx`（仮組み: 地図 + 凡例を固定年 1960 で表示）

**Interfaces:**
- Consumes: `getSnapshotYear` / `getRegime`（Task 3）、`regimes.json`（Task 4）、`public/maps/*.topo.json`（Task 2）
- Produces:

```ts
// useSnapshot: スナップショット TopoJSON の取得・キャッシュ
function useSnapshot(snapshotYear: SnapshotYear):
  { data: object | null; error: string | null; retry: () => void }
// WorldMap
interface WorldMapProps {
  year: number;
  selectedEntity: string | null;
  onSelect: (name: string | null) => void;
}
```

- [ ] **Step 1:** `npm install react-simple-maps`（`.npmrc` により legacy-peer-deps で入る）。型が必要なら `npm i -D @types/react-simple-maps`。
- [ ] **Step 2:** `useSnapshot` を実装。モジュールスコープの `Map<number, object>` キャッシュ → 無ければ `fetch("/maps/world_" + y + ".topo.json")`。失敗時は `error` を返し `retry()` で再試行。
- [ ] **Step 3:** `WorldMap` を実装:
  - `ComposableMap`（projection: `geoNaturalEarth1` 相当の `"geoNaturalEarth1"`）+ `ZoomableGroup` + `Geographies geography={topoJsonObject}`
  - 塗り: `fill={REGIME_COLORS[getRegime(regimes, geo.properties.NAME, year)]}`、境界線 `stroke="#fff"`、`strokeWidth={0.3}`
  - ホバー: title ツールチップ（`nameJa ?? NAME` + 体制ラベル）。ホバー中は明度を上げる（`filter: brightness(1.15)` など）
  - クリック: `onSelect(NAME)`（同じ国を再クリックで `null`）
  - `error` 時: メッセージ +「再試行」ボタン
  - `"use client"` を付ける
- [ ] **Step 4:** `Legend` を実装（3 色の丸 + `REGIME_LABELS`、横並び）。
- [ ] **Step 5:** `page.tsx` に固定 `year=1960` で WorldMap + Legend を仮組みし、`npm run dev` でソ連圏が赤・西側が青・アフリカ植民地がグレーに見えることをブラウザで目視確認（スクリーンショット確認）。
- [ ] **Step 6:** `npm run build` 成功を確認。
- [ ] **Step 7:** Commit: `feat: add world map rendering with regime coloring`

---

### Task 6: インタラクション（YearSlider / StatsBar / CountryDetail / ページ統合）

**Files:**
- Create: `src/components/YearSlider.tsx`, `src/components/StatsBar.tsx`, `src/components/CountryDetail.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx`（メタデータ・タイトル「世界体制マップ」）

**Interfaces:**
- Consumes: Task 3〜5 の全て
- Produces:

```ts
interface YearSliderProps { year: number; onChange: (y: number) => void; }
// 再生状態は YearSlider 内部で管理（200ms/年、MAX_YEAR で自動停止）
interface StatsBarProps { year: number; }
// StatsBar 内部で useSnapshot(getSnapshotYear(year)) を呼ぶ（キャッシュ済みなので再フェッチなし）
interface CountryDetailProps { entityName: string; onClose: () => void; }
```

- [ ] **Step 1:** `YearSlider`: `<input type="range" min={MIN_YEAR} max={MAX_YEAR}>` + 現在年の大きな表示 + ▶/⏸ ボタン。再生は `setInterval` 200ms で +1 年、`MAX_YEAR` 到達で停止。アンマウント時に interval をクリア。
- [ ] **Step 2:** `StatsBar`: 現在スナップショットの feature を NAME で重複除去し `getRegime` で集計。「社会主義 n・資本主義 m・その他 k」と 3 色の割合バー（横積みバー）を表示。
- [ ] **Step 3:** `CountryDetail`: `regimes.json` のエントリから periods を「1922年〜1991年: 社会主義」形式で縦に列挙（`to: null` は「現在」）。periods が年範囲を覆わない区間は表示しない（明示された期間のみ表示）。`note` があれば小さく表示。閉じるボタンで `onClose()`。エントリが無い/periods 空なら「分類データなし（植民地・その他）」と表示。
- [ ] **Step 4:** `page.tsx` を統合: `useState` で `year`（初期値 1960）と `selectedEntity`。レイアウトは仕様書の UI 図の通り（デスクトップ: 地図右に詳細パネル、モバイル: 縦積み）。フッターに出典表記「地図データ: aourednik/historical-basemaps (GPL-3.0)」とリンク。
- [ ] **Step 5:** `npm run dev` で以下を目視確認: スライダーで 1950→1995 と動かすとソ連が解体される / 再生ボタンで自動送り / 中国クリックで 1949– 社会主義の変遷表示 / 統計バーの数が年で変わる。
- [ ] **Step 6:** `npm run build` と `npm run test` 成功を確認。
- [ ] **Step 7:** Commit: `feat: add year slider, stats bar and country detail panel`

---

### Task 7: README と仕上げ

**Files:**
- Create: `README.md`

- [ ] **Step 1:** README に記載: アプリ概要 / スクリーンショット（任意）/ 開発方法（install, dev, test, build）/ データ出典と GPL-3.0 / **分類基準**（仕様書の基準を転記）/ **既知の制約**（1960〜1991 の国境スナップショット欠落、境界事例の判断は `note` 参照）/ 地図データ再生成手順（`node scripts/prepare-maps.mjs`）。
- [ ] **Step 2:** `npm run lint` / `npm run test` / `npm run build` 全て成功を確認。
- [ ] **Step 3:** Commit: `docs: add README with data sources and known limitations`

---

### Task 8: GitHub プッシュ

- [ ] **Step 1:** `gh repo create regime-atlas --public --source . --push`（アカウント: yasu-programming）
- [ ] **Step 2:** `gh repo view --web` で確認（URL を報告）。

---

### Task 9: Vercel デプロイ

- [ ] **Step 1:** vercel プラグインの deploy スキル（`/vercel:deploy prod`）または `vercel` CLI でプロダクションデプロイ。
- [ ] **Step 2:** デプロイ URL にアクセスし、地図表示・スライダー・統計・詳細パネルの動作を確認（ビルドログにエラーがないこと）。
- [ ] **Step 3:** GitHub リポジトリと Vercel プロジェクトを連携（push で自動デプロイ）できていることを確認。
