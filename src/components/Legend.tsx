import { REGIME_COLORS, REGIME_LABELS, type Regime } from "../lib/types";

const REGIMES: Regime[] = ["socialist", "capitalist", "other"];

export function Legend() {
  return (
    <section aria-label="体制の凡例" className="flex flex-wrap justify-center gap-5 text-sm">
      {REGIMES.map((regime) => (
        <div key={regime} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: REGIME_COLORS[regime] }}
          />
          <span>{REGIME_LABELS[regime]}</span>
        </div>
      ))}
    </section>
  );
}
