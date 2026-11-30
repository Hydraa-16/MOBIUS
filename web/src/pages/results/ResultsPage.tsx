import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { QualityFields, RunResult } from "../../api/types";
import { Page } from "../../components/AppShell";
import { Breakeven, outcomeText } from "../../components/charts/Breakeven";
import { StackedStages } from "../../components/charts/StackedStages";
import { StageBars } from "../../components/charts/StageBars";
import { Tornado } from "../../components/charts/Tornado";
import { Icon } from "../../components/Icon";
import { Banner, Empty, ErrorState, Loading, QualityBadges, Tabs } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useInspector } from "../../context/InspectorContext";
import { km, mass, num, pct, shortHash, tonnes } from "../../lib/format";
import { GRID_LABEL, STAGE_LABEL } from "../../lib/labels";
import { FIELD_LABEL, VALUE_LABEL } from "../../lib/quality";
import { useRunBundle, type RunBundle } from "./useRunBundle";

type Tab = "overview" | "lifecycle" | "sensitivity" | "assumptions" | "sources";
const TABS: { value: Tab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "lifecycle", label: "Lifecycle" },
  { value: "sensitivity", label: "Sensitivity" },
  { value: "assumptions", label: "Assumptions" },
  { value: "sources", label: "Sources" },
];

export function ResultsPage() {
  const { state, stale } = useAssessment();
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) ?? "overview";
  const bundle = useRunBundle(state.runIds);
  const nav = useNavigate();

  if (state.runIds.length === 0)
    return (
      <Page title="Results" crumbs={[{ to: "/app", label: "Overview" }, { label: "Results" }]}>
        <Empty
          icon="chart"
          title="No assessment has been run yet"
          action={
            <Link className="btn btn-primary" to="/app/assess">
              Start an assessment <Icon name="arrowRight" />
            </Link>
          }
        >
          Results appear here once every input is sourced or explicitly assumed and the run succeeds.
        </Empty>
      </Page>
    );

  const b = bundle.data;
  const title = b ? b.variants.map((v) => `${v.make} ${b.names[v.id]}`).join(" vs ") : "Results";
  const lifetime = b?.results[0]?.lifetime_km;

  return (
    <Page
      title={title}
      crumbs={[{ to: "/app", label: "Overview" }, { to: "/app/assess/review", label: "Assess" }, { label: "Results" }]}
      lede={b && lifetime ? `${km(lifetime)} · cradle-to-grave · GWP100 (IPCC AR6) · dataset ${b.results[0].dataset_version}` : undefined}
      actions={
        <>
          <button className="btn btn-secondary btn-sm" onClick={() => nav("/app/assess/parameters")}>
            <Icon name="assess" /> Change assumptions
          </button>
          <button className="btn btn-secondary btn-sm" disabled title="Report export is planned (priority 8)">
            <Icon name="download" /> Export
          </button>
        </>
      }
    >
      {stale && (
        <Banner tone="warning" title="Assumptions changed since this run.">
          These results reflect the earlier scenario. <Link to="/app/assess/review">Review and re-run</Link> to update
          them.
        </Banner>
      )}
      {bundle.error && (bundle.error as { code?: string }).code === "NOT_FOUND" ? (
        <Empty
          icon="refresh"
          title="These runs are no longer available"
          action={
            <Link className="btn btn-primary" to="/app/assess/review">
              Review and re-run
            </Link>
          }
        >
          {bundle.error.message} Your vehicles and parameters are kept.
        </Empty>
      ) : bundle.error ? (
        <ErrorState error={bundle.error} onRetry={bundle.reload} />
      ) : !b ? (
        <Loading label="Loading results" />
      ) : (
        <>
          <RunStrip b={b} />
          <Tabs label="Result views" value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })} items={TABS} />
          <div role="tabpanel" aria-label={TABS.find((t) => t.value === tab)?.label} className="stack-lg">
            {tab === "overview" && <Overview b={b} />}
            {tab === "lifecycle" && <Lifecycle b={b} />}
            {tab === "sensitivity" && <Sensitivity b={b} />}
            {tab === "assumptions" && <Assumptions b={b} />}
            {tab === "sources" && <Sources b={b} />}
          </div>
        </>
      )}
    </Page>
  );
}

function RunStrip({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  return (
    <div className="row" style={{ gap: "var(--sp-2) var(--sp-5)" }}>
      {b.results.map((r) => (
        <button
          key={r.run_id}
          className="btn btn-ghost btn-sm"
          onClick={() => inspect({ kind: "run", run: r, variantName: b.names[r.variant_id] })}
          title="Reproducibility: run, snapshot hash, versions"
        >
          <span className="badge badge-verified badge-plain" style={{ height: 18 }}>
            SUCCEEDED
          </span>
          {b.names[r.variant_id]} · <span className="hash">{r.run_id}</span> · <span className="hash">sha256 {shortHash(r.snapshot_hash)}</span>
        </button>
      ))}
      <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
        Engine: {b.results[0].engine}
      </span>
    </div>
  );
}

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

function Overview({ b }: { b: RunBundle }) {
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

function Lifecycle({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  return (
    <>
      <StageBars series={b.results.map((r) => ({ run: r, name: b.names[r.variant_id] }))} colors={b.results.map((r) => b.colors[r.variant_id])} />
      {b.results.map((r) => (
        <section key={r.run_id} className="card stack" aria-label={`${b.names[r.variant_id]} inputs`}>
          <h3>{b.names[r.variant_id]} · inputs by stage</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">Input</th>
                  <th scope="col" className="r">kg CO2e</th>
                  <th scope="col" className="r">Share</th>
                  <th scope="col">Quality</th>
                </tr>
              </thead>
              <tbody>
                {r.inputs.map((i) => (
                  <tr key={i.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "input", input: i, run: r })} onKeyDown={(e) => e.key === "Enter" && inspect({ kind: "input", input: i, run: r })}>
                    <td className="muted">{STAGE_LABEL[i.stage]}</td>
                    <th scope="row">{i.label}</th>
                    <td className="r">{Math.round(i.value).toLocaleString("en-GB")}</td>
                    <td className="r">{pct(i.share_of_total)}</td>
                    <td>
                      <QualityBadges quality={i.quality} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}

function Sensitivity({ b }: { b: RunBundle }) {
  if (!b.comparison || !b.tornado)
    return (
      <Empty icon="bars" title="Sensitivity needs a petrol and an EV run">
        Run the Nexon petrol and Nexon.ev together to see what moves the difference and where the curves cross.
      </Empty>
    );
  return (
    <>
      <Tornado data={b.tornado} />
      <Breakeven data={b.comparison} names={b.names} colors={b.colors} lifetimeKm={b.results[0].lifetime_km} />
      <p className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
        One-at-a-time ranges only. A parameter is varied only if it has a sourced range; others stay at base. Monte Carlo
        is a should-have (Phase 4) and is not shown.
      </p>
    </>
  );
}

function Assumptions({ b }: { b: RunBundle }) {
  const { data } = useCatalog();
  const { inspect } = useInspector();
  const s = b.results[0].scenario;
  const pts = new Set(b.variants.map((v) => v.powertrain_code));
  const params = (data?.parameters ?? []).filter((p) => p.applies_to.length === 0 || p.applies_to.some((c) => pts.has(c)));
  return (
    <>
      <section className="card stack">
        <h3>Scenario</h3>
        <dl className="kv" style={{ gridTemplateColumns: "200px 1fr" }}>
          <dt>Grid over life</dt>
          <dd>{GRID_LABEL[s.grid_scenario]}</dd>
          <dt>Fuel blend</dt>
          <dd>{s.blend}</dd>
          <dt>Full chain</dt>
          <dd>{s.full_chain ? "On (both)" : "Off: combustion CO2 on both sides"}</dd>
          <dt>Battery replacement</dt>
          <dd>{s.battery_replacement ? "One, mid-life" : "None"}</dd>
          <dt>Occupancy</dt>
          <dd>{s.occupancy}</dd>
          <dt>Years</dt>
          <dd>{s.years}</dd>
          <dt>End-of-life method</dt>
          <dd>Cut-off; credits reported separately</dd>
        </dl>
      </section>
      <section className="card stack">
        <h3>Parameters used</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Parameter</th>
                <th scope="col" className="r">Value</th>
                <th scope="col">Basis</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {params.map((p) => {
                const v = p.code === "lifetime_km" ? s.lifetime_km : (s.overrides[p.code] ?? p.base);
                const ua = s.user_assumptions.includes(p.code);
                return (
                  <tr key={p.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "parameter", parameter: p, value: v ?? undefined, userAssumption: ua })}>
                    <th scope="row">{p.label}</th>
                    <td className="r">{v === null || v === undefined ? "—" : `${num(v)} ${p.unit}`}</td>
                    <td>
                      <QualityBadges quality={p.quality} userAssumption={ua} />
                    </td>
                    <td className="muted">{p.source ? `${p.source.publisher ?? ""} ${p.source.edition ?? ""}`.trim() : "—"}</td>
                  </tr>
                );
              })}
              {s.user_assumptions
                .filter((c) => !params.some((p) => p.code === c))
                .map((c) => (
                  <tr key={c}>
                    <th scope="row">{c.replace(/_/g, " ")}</th>
                    <td className="r">{num(s.overrides[c])}</td>
                    <td>
                      <QualityBadges quality={null} userAssumption />
                    </td>
                    <td className="muted">—</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Sources({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  const fields = Object.keys(FIELD_LABEL) as (keyof QualityFields)[];
  const [which, setWhich] = useState(b.results[0].run_id);
  const r = b.results.find((x) => x.run_id === which) ?? b.results[0];
  const sources = r.inputs.filter((i) => i.source);
  return (
    <>
      {b.results.length > 1 && (
        <Tabs segmented label="Vehicle" value={which} onChange={setWhich} items={b.results.map((x) => ({ value: x.run_id, label: b.names[x.variant_id] }))} />
      )}
      <section className="card stack">
        <h3>Sources behind this result</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Input</th>
                <th scope="col">Source</th>
                <th scope="col">Locator</th>
                <th scope="col" className="r">Share</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((i) => (
                <tr key={i.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "input", input: i, run: r })}>
                  <th scope="row">{i.label}</th>
                  <td>
                    {i.source!.publisher ?? i.source!.title} {i.source!.edition && <span className="subtle">· {i.source!.edition}</span>}
                  </td>
                  <td className="muted">{i.source!.locator}</td>
                  <td className="r">{pct(i.share_of_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
          {pct(r.inputs.filter((i) => !i.source).reduce((s, i) => s + i.share_of_total, 0), 0)} of the total rests on inputs with
          no source on record yet.
        </p>
      </section>
      <section className="card stack">
        <h3>Quality shares by field (V11)</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">Shares (each field sums to 100%)</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((f) => (
                <tr key={f}>
                  <th scope="row">{FIELD_LABEL[f]}</th>
                  <td>
                    {Object.entries(r.quality_shares.by_field[f])
                      .sort((a, z) => z[1] - a[1])
                      .map(([k, v]) => `${VALUE_LABEL[k] ?? k} ${pct(v, 0)}`)
                      .join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
