"use client";

import { useState } from "react";
import { CountryDetail } from "../components/CountryDetail";
import { Legend } from "../components/Legend";
import { StatsBar } from "../components/StatsBar";
import { WorldMap } from "../components/WorldMap";
import { YearSlider } from "../components/YearSlider";

export default function Home() {
  const [year, setYear] = useState(1960);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <header className="border-b border-slate-200 bg-white px-4 py-5 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">世界体制マップ</h1>
        <p className="mt-1 text-sm text-slate-600">歴史的国境と社会主義・資本主義体制の変遷</p>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        <div
          className={
            selectedEntity
              ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]"
              : "grid gap-4"
          }
        >
          <section aria-label="世界地図" className="min-w-0">
            <WorldMap
              year={year}
              selectedEntity={selectedEntity}
              onSelect={setSelectedEntity}
            />
          </section>
          {selectedEntity && (
            <aside className="min-w-0 lg:max-h-[34rem] lg:overflow-y-auto">
              <CountryDetail entityName={selectedEntity} onClose={() => setSelectedEntity(null)} />
            </aside>
          )}
        </div>

        <StatsBar year={year} />
        <YearSlider year={year} onChange={setYear} />
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <Legend />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-600">
        地図データ:{" "}
        <a
          href="https://github.com/aourednik/historical-basemaps"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-4 hover:text-slate-950"
        >
          aourednik/historical-basemaps (GPL-3.0)
        </a>
      </footer>
    </div>
  );
}
