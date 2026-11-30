import { Link } from "react-router-dom";
import { Page } from "../components/AppShell";
import { Breakeven } from "../components/charts/Breakeven";
import { StageBars } from "../components/charts/StageBars";
import { Icon } from "../components/Icon";
import { Banner, Empty, ErrorState, Loading, QualityBadges } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import { useCatalog } from "../context/CatalogContext";
import { km, num, pct, tonnes } from "../lib/format";
import { FU_LABEL, POWERTRAIN_SHORT } from "../lib/labels";
import { useRunBundle } from "./results/useRunBundle";

export function Compare() {
  const { state } = useAssessment();
  const { data: cat } = useCatalog();
  const bundle = useRunBundle(state.runIds);
  const b = bundle.data;

  if (state.runIds.length < 2)
    return (
      <Page title="Compare vehicles" lede="Side-by-side lifecycle comparison under India-specific assumptions." crumbs={[{ to: "/app", label: "Overview" }, { label: "Compare" }]}>
        <Empty
          icon="compare"
          title="Nothing to compare yet"
          action={
            <Link className="btn btn-primary" to="/app/assess">
              Assess two vehicles <Icon name="arrowRight" />
            </Link>
          }
        >
          Select the Nexon petrol and the Nexon.ev in an assessment and run them together. Comparisons are only allowed
          within one functional unit and boundary.
        </Empty>
      </Page>
    );

  return (
    <Page title="Compare vehicles" lede="Options, units, boundaries and assumptions stay visible throughout." crumbs={[{ to: "/app", label: "Overview" }, { label: "Compare" }]}>
      {bundle.error ? (
        <ErrorState error={bundle.error} onRetry={bundle.reload} />
      ) : !b ? (
        <Loading label="Loading comparison" />
      ) : (
        <>
          <div className="vehicle-pair">
            {b.results.map((r, i) => {
              const v = b.variants[i];
              const fu = cat?.segments.flatMap((s) => s.subcategories).find((s) => s.code === v.subcategory_code)?.functional_unit;
              return (
                <div key={r.run_id} className="card vehicle-card" style={{ ["--swatch" as string]: b.colors[v.id] }}>
                  <div className="row row-between">
                    <div>
                      <h3>
                        {v.make} {b.names[v.id]}
                      </h3>
                      <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
                        {POWERTRAIN_SHORT[v.powertrain_code]} · {v.variant}
                      </span>
                    </div>
                    {r.illustrative && <span className="badge badge-plain">ILLUSTRATIVE</span>}
                  </div>
                  <div className="hero-figure">
                    {tonnes(r.total_kg_co2e)}
                    <small style={{ fontSize: "var(--fs-md)", marginLeft: 6, color: "var(--text-2)" }}>t CO2e</small>
                  </div>
                  <dl className="kv">
                    <dt>Functional unit</dt>
                    <dd>
                      1 vehicle, {km(r.lifetime_km)}{fu ? ` · per ${FU_LABEL[fu]}` : ""}
                    </dd>
                    <dt>Per km</dt>
                    <dd className="num">{num((r.total_kg_co2e / r.lifetime_km) * 1000, 0)} g CO2e/km</dd>
                    <dt>Fixed (F)</dt>
                    <dd className="num">{tonnes(r.fixed_kg_co2e)} t at purchase</dd>
                    <dt>Per-km (v)</dt>
                    <dd className="num">{num(r.per_km_kg_co2e * 1000, 0)} g/km use + maintenance</dd>
                    <dt>Proxy / estimated</dt>
                    <dd>
                      {pct(r.quality_shares.proxy, 0)} / {pct(r.quality_shares.estimated, 0)}
                    </dd>
                  </dl>
                </div>
              );
            })}
          </div>

          {b.comparison && !b.comparison.comparable ? (
            <Banner tone="critical" title="These results are not directly comparable.">
              {b.comparison.reasons.join(" ")}
            </Banner>
          ) : (
            <Banner tone="good" title="Equivalent scope.">
              Same functional unit, lifetime, boundary (cradle-to-grave, seven stages), characterisation (GWP100, AR6) and
              dataset version. Full-chain terms are {b.results[0].scenario.full_chain ? "on" : "off"} for both.
            </Banner>
          )}

          <StageBars series={b.results.map((r) => ({ run: r, name: b.names[r.variant_id] }))} colors={b.results.map((r) => b.colors[r.variant_id])} />
          {b.comparison && <Breakeven data={b.comparison} names={b.names} colors={b.colors} lifetimeKm={b.results[0].lifetime_km} />}

          <section className="card stack">
            <h3>Assumption differences</h3>
            <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
              Inputs that apply to only one vehicle. Shared inputs (lifetime, scenario) are identical by construction.
            </p>
            <div className="grid grid-2">
              {b.variants.map((v) => {
                const own = (cat?.parameters ?? []).filter((p) => p.applies_to.includes(v.powertrain_code));
                const s = b.results[0].scenario;
                return (
                  <div key={v.id} className="stack">
                    <strong>{b.names[v.id]}</strong>
                    {own.map((p) => {
                      const val = s.overrides[p.code] ?? p.base;
                      return (
                        <div key={p.code} className="row row-between" style={{ fontSize: "var(--fs-sm)", borderBottom: "1px solid var(--line)", paddingBottom: 6 }}>
                          <span>{p.label}</span>
                          <span className="row" style={{ gap: 8 }}>
                            <span className="num">{val === null ? "—" : `${num(val)} ${p.unit}`}</span>
                            <QualityBadges quality={p.quality} userAssumption={s.user_assumptions.includes(p.code)} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </Page>
  );
}
