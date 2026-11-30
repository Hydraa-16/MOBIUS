import { Banner } from "../../../components/ui";
import { StackedStages } from "../../../components/charts/StackedStages";
import { outcomeText } from "../../../components/charts/Breakeven";
import { km, mass, num, pct, tonnes } from "../../../lib/format";
import type { RunResult } from "../../../api/types";
import type { RunBundle } from "../useRunBundle";

function QualityBanner({ r, name }: { r: RunResult; name: string }) {
  const q = r.quality_shares;
  return (
    <div className="card card-tight stack" style={{ gap: 6 }}>
      <span className="stat-label">{name} · how much rests on what</span>
      <div className="row" style={{ gap: "var(--sp-2) var(--sp-5)", fontSize: "var(--fs-sm)" }}>
        <span>
          <strong className="num">{pct(q.proxy, 0)}</strong> <span className="badge badge-proxy">PROXY</span>
        </span>
        <span>
          <strong className="num">{pct(q.adapted, 0)}</strong> <span className="badge badge-adapted">ADAPTED</span>
        </span>
        <span>
          <strong className="num">{pct(q.estimated, 0)}</strong> <span className="badge badge-estimated">ESTIMATED</span>
        </span>
        <span>
          <strong className="num">{pct(q.by_field.verification.verified ?? 0, 0)}</strong>{" "}
          <span className="badge badge-verified">VERIFIED</span>
        </span>
        {q.user_assumption > 0 && (
          <span>
            <strong className="num">{pct(q.user_assumption, 0)}</strong> <span className="badge badge-estimated">USER ASSUMPTION</span>
          </span>
        )}
      </div>
      <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
        Shares of the lifecycle total (credits excluded). PROXY, ADAPTED and ESTIMATED overlap, so they are reported separately.
      </span>
    </div>
  );
}

export function OverviewTab({ b }: { b: RunBundle }) {
  const c = b.comparison;
  const occ = b.results[0].scenario.occupancy;
  return (
    <>
      {b.results.some((r) => r.illustrative) && (
        <Banner tone="info" title="ILLUSTRATIVE results.">
          The use stage follows methodology equations (2) and (3) with the documented Round 1 inputs; every other stage uses
          unsourced placeholders. Do not quote these numbers.
        </Banner>
      )}
      <div className={`grid ${b.results.length === 2 ? "grid-3" : "grid-2"}`}>
        {b.results.map((r) => (
          <div key={r.run_id} className="card vehicle-card" style={{ ["--swatch" as string]: b.colors[r.variant_id] }}>
            <span className="stat-label">{b.names[r.variant_id]} · lifecycle total</span>
            <div className="hero-figure">
              {tonnes(r.total_kg_co2e)}
              <small style={{ fontSize: "var(--fs-md)", marginLeft: 6, color: "var(--text-2)" }}>t CO2e</small>
            </div>
            <span className="muted num" style={{ fontSize: "var(--fs-sm)" }}>
              {num((r.total_kg_co2e / r.lifetime_km) * 1000, 0)} g CO2e/km
              {occ > 1 && ` · ${num((r.total_kg_co2e / r.lifetime_km / occ) * 1000, 0)} g/passenger-km`}
              {" · "}credits {mass(r.eol_credit_kg_co2e)} (separate)
            </span>
          </div>
        ))}
        {c && (
          <div className="card stack" style={{ gap: 6 }}>
            <span className="stat-label">EV − petrol difference</span>
            {c.comparable ? (
              <>
                <div className="hero-figure" style={{ fontSize: "2.5rem" }}>
                  {c.difference_kg_co2e > 0 ? "+" : c.difference_kg_co2e < 0 ? "−" : ""}
                  {tonnes(Math.abs(c.difference_kg_co2e))}
                  <small style={{ fontSize: "var(--fs-md)", marginLeft: 6, color: "var(--text-2)" }}>t CO2e</small>
                </div>
                <span className="muted" style={{ fontSize: "var(--fs-sm)" }}>
                  {outcomeText(c.breakeven)}
                  {c.breakeven.d_star_km ? ` (d* ≈ ${km(Math.round(c.breakeven.d_star_km / 1000) * 1000)}${c.breakeven.within_lifetime === false ? " at constant per-km emissions" : ""})` : ""}. Conditional on
                  grid factor, efficiency, battery factor and lifetime.
                </span>
              </>
            ) : (
              <Banner tone="critical" title="Not comparable.">
                {c.reasons.join(" ")}
              </Banner>
            )}
          </div>
        )}
      </div>
      <div className={`grid ${b.results.length === 2 ? "grid-2" : ""}`}>
        {b.results.map((r) => (
          <QualityBanner key={r.run_id} r={r} name={b.names[r.variant_id]} />
        ))}
      </div>
      <StackedStages series={b.results.map((r) => ({ run: r, name: b.names[r.variant_id] }))} />
      <p className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
        Excluded: capital goods and infrastructure; impact categories other than climate change. Click any segment to
        inspect its inputs and sources.
      </p>
    </>
  );
}
