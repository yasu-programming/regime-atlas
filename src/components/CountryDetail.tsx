import regimesJson from "../data/regimes.json";
import { REGIME_COLORS, type RegimeData } from "../lib/types";
import { formatRegimePeriod } from "../lib/ui";

const regimes = regimesJson as RegimeData;

interface CountryDetailProps {
  entityName: string;
  onClose: () => void;
}

export function CountryDetail({ entityName, onClose }: CountryDetailProps) {
  const entry = regimes[entityName];
  const displayName = entry?.nameJa ?? entityName;

  return (
    <section aria-labelledby="country-detail-title" className="h-full rounded-xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">体制の変遷</p>
          <h2 id="country-detail-title" className="text-xl font-bold">
            {displayName}
          </h2>
          {displayName !== entityName && <p className="text-sm text-slate-500">{entityName}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="詳細パネルを閉じる"
          className="rounded-md px-2 py-1 text-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          ×
        </button>
      </div>

      {!entry || entry.periods.length === 0 ? (
        <p className="rounded-lg bg-slate-100 p-4 text-sm text-slate-600">
          分類データなし（植民地・その他）
        </p>
      ) : (
        <ol className="space-y-4 border-l border-slate-200 pl-5">
          {entry.periods.map((period) => (
            <li key={`${period.from}-${period.to}-${period.regime}`} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[1.55rem] h-3 w-3 rounded-full ring-4 ring-white"
                style={{ backgroundColor: REGIME_COLORS[period.regime] }}
              />
              <p className="text-sm font-semibold">{formatRegimePeriod(period)}</p>
              {period.note && <p className="mt-1 text-xs leading-relaxed text-slate-500">{period.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
