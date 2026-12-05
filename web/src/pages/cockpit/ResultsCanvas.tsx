import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import type { QualityFields, RunResult } from "../../api/types";
import { Breakeven, outcomeText } from "../../components/charts/Breakeven";
import { LifecycleRibbon } from "../../components/charts/LifecycleRibbon";
import { Tornado } from "../../components/charts/Tornado";
import { Icon } from "../../components/Icon";
import { Banner, Empty, ErrorState, Loading, Panel, QualityBadges, Tabs } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useInspector } from "../../context/InspectorContext";
import { useStageLens } from "../../context/StageLens";
import { km, mass, num, pct, shortHash, tonnes } from "../../lib/format";
import { GRID_LABEL, STAGE_LABEL } from "../../lib/labels";
import { FIELD_LABEL, VALUE_LABEL } from "../../lib/quality";
import { useRunBundle, type RunBundle } from "../results/useRunBundle";
import { GapPanel, KeyFigures, ProvenanceTable, QualityBanner, pairOf } from "./ResultsOverview";
import { AutoHeight, CountingNumber, Reveal, SwapPanel } from "../../components/animate/primitives";

type Tab = "overview" | "sensitivity" | "inputs" | "assumptions";
const TABS: { value: Tab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "sensitivity", label: "Sensitivity" },
  { value: "inputs", label: "Inputs & sources" },
  { value: "assumptions", label: "Assumptions" },
];

const ENGINE_LABEL: Record<string, string> = { "openlca-ipc": "openLCA (IPC)", "numpy-fallback": "NumPy fallback", "illustrative-model": "Illustrative model" };

// ------------------------------------------------------------------ run context
/** What these results rest on, in one line, so assumptions never disappear after Run. */
function RunContext({ b, onEdit }: { b: RunBundle; onEdit?: (tab: "scenario" | "data" | "parameters") => void }) {
  const s = b.results[0].scenario;
  const ua = s.user_assumptions.length;
  const adjusted = Object.keys(s.overrides).filter((k) => !s.user_assumptions.includes(k)).length;
  return (
    <div className="glass run-context" aria-label="Run context">
      {ua > 0 ? (
        <span className="badge badge-user" title="This run uses values you entered to fill gaps. It is not an official run.">
          <i /> EXPLORATORY · {ua} USER ASSUMPTION{ua === 1 ? "" : "S"}
        </span>
      ) : (
        <span className="badge badge-verified">
          <i /> NO USER ASSUMPTIONS
        </span>
      )}
      <span className="ctx">
        <span>{GRID_LABEL[s.grid_scenario]} grid</span>
        <span>{s.blend}</span>
        <span>Full chain {s.full_chain ? "on" : "off"}</span>
        <span>{s.battery_replacement ? "One battery replacement" : "No battery replacement"}</span>
        <span>{km(s.lifetime_km)}</span>
        <span className="hash">{b.results[0].dataset_version}</span>
        <span className="hash">{ENGINE_LABEL[b.results[0].engine] ?? b.results[0].engine}</span>
        {adjusted > 0 && <span>{adjusted} adjusted</span>}
      </span>
      {onEdit && (
        <span className="ctx-links">
          <button type="button" className="link-btn" onClick={() => onEdit("scenario")}>
            Scenario
          </button>
          <button type="button" className="link-btn" onClick={() => onEdit("data")}>
            Missing data
          </button>
          <button type="button" className="link-btn" onClick={() => onEdit("parameters")}>
            Parameters
          </button>
        </span>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ verdict
/**
 * The answer in one sentence, before any chart: which vehicle emits less over the lifetime, by how much,
 * and how much of that answer rests on the user's own assumptions. Every figure comes from the run.
 */
function Verdict({ b }: { b: RunBundle }) {
  const c = b.comparison;
  const r0 = b.results[0];
  const km0 = km(r0.lifetime_km);
  const assumed = r0.scenario.user_assumptions.length;
  const illustrative = b.results.some((r) => r.illustrative);
  const ev = b.variants.find((v) => v.powertrain_code === "BEV");
  const ice = b.variants.find((v) => v.powertrain_code !== "BEV");
  let headline: ReactNode;
  if (b.results.length === 1) {
    headline = (
      <>
        Over {km0}, the {b.names[r0.variant_id]} emits <strong className="num">{tonnes(r0.total_kg_co2e)} t CO2e</strong> across seven lifecycle stages.
      </>
    );
  } else if (!c || !c.comparable || !ev || !ice) {
    headline = <>These two vehicles cannot be compared directly{c?.reasons.length ? `: ${c.reasons.join(" ")}` : "."}</>;
  } else {
    const d = c.difference_kg_co2e;
    const lower = d < 0 ? ev : ice;
    const higher = d < 0 ? ice : ev;
    headline =
      Math.abs(d) < 1
        ? <>Over {km0}, the {b.names[ev.id]} and the {b.names[ice.id]} emit about the same.</>
        : (
          <>
            In this scenario, over {km0}, the <strong>{b.names[lower.id]}</strong> comes out{" "}
            <strong className="num">{tonnes(Math.abs(d))} t CO2e lower</strong> than the {b.names[higher.id]}.
          </>
        );
  }
  return (
    <Reveal onMount className="glass verdict dither-dots" aria-live="polite">
      <img className="verdict-mark" src="/brand/mark-64.png" alt="" width={40} height={40} />
      <div className="verdict-body">
        <span className="verdict-kicker">What this run says</span>
        <p className="verdict-line">{headline}</p>
        <p className="verdict-sub">
          {c?.comparable && <>{outcomeText(c.breakeven)}. The answer is conditional on grid factor, efficiency, battery factor and lifetime. </>}
          {assumed > 0
            ? `${assumed} input${assumed === 1 ? " is" : "s are"} your own assumption${assumed === 1 ? "" : "s"}, so this is an exploratory answer.`
            : "Every input has a source on record."}
          {illustrative && " Illustrative data: not MOBIUS results, do not quote."}
        </p>
      </div>
    </Reveal>
  );
}

// ------------------------------------------------------------------ ledger
function Provenance({ r, name }: { r: RunResult; name: string }) {
  const { inspect } = useInspector();
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      style={{ height: "auto", minHeight: 22, padding: "2px 6px", marginLeft: -6, justifySelf: "start", maxWidth: "100%", minWidth: 0 }}
      onClick={() => inspect({ kind: "run", run: r, variantName: name })}
      title="Reproducibility: run, snapshot hash, versions"
    >
      <span className="hash" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%", textAlign: "left" }}>
        {r.run_id} · sha256 {shortHash(r.snapshot_hash)}
      </span>
    </button>
  );
}

function Ledger({ b, stale }: { b: RunBundle; stale: boolean }) {
  const c = b.comparison;
  const occ = b.results[0].scenario.occupancy;
  return (
    <section className={`glass ledger${stale ? " stale" : ""}`} aria-label="Result ledger">
      {b.results.map((r) => (
        <div key={r.run_id} className="ledger-cell" data-tone="series" style={{ ["--c" as string]: b.colors[r.variant_id] }}>
          <span className="label">
            <i style={{ ["--c" as string]: b.colors[r.variant_id] }} />
            {b.names[r.variant_id]} · lifecycle
          </span>
          <span className="value num">
            <CountingNumber value={r.total_kg_co2e} format={tonnes} />
            <small>t CO2e</small>
          </span>
          <span className="sub">
            <span className="num">{num((r.total_kg_co2e / r.lifetime_km) * 1000, 0)}</span> g/km
            {occ > 1 && (
              <>
                {" "}
                · <span className="num">{num((r.total_kg_co2e / r.lifetime_km / occ) * 1000, 0)}</span> g/pkm
              </>
            )}{" "}
            · credits {mass(r.eol_credit_kg_co2e)}
          </span>
          <Provenance r={r} name={b.names[r.variant_id]} />
        </div>
      ))}
      {b.results.length === 2 && c && (
        <>
          <div className="ledger-cell" data-tone={!c.comparable ? "bad" : c.difference_kg_co2e > 0 ? "worse" : "better"}>
            <span className="label">EV − petrol</span>
            {c.comparable ? (
              <>
                <span className="value num">
                  {c.difference_kg_co2e > 0 ? "+" : c.difference_kg_co2e < 0 ? "−" : ""}
                  <CountingNumber value={Math.abs(c.difference_kg_co2e)} format={tonnes} />
                  <small>t CO2e</small>
                </span>
                <span className="sub">Conditional on grid, efficiency, battery factor and lifetime.</span>
              </>
            ) : (
              <span className="sub" style={{ color: "var(--bad)" }}>
                Not comparable: {c.reasons.join(" ")}
              </span>
            )}
          </div>
          <div>
            <span className="label">Breakeven</span>
            {c.breakeven.d_star_km && c.breakeven.within_lifetime !== false ? (
              <span className="value num">
                {num(Math.round(c.breakeven.d_star_km / 1000) * 1000)}
                <small>km</small>
              </span>
            ) : (
              <span className="value" style={{ fontSize: "var(--t-22)", letterSpacing: "-0.01em", lineHeight: 1.2 }}>
                None within lifetime
              </span>
            )}
            <span className="sub">
              {outcomeText(c.breakeven)}
              {c.breakeven.d_star_km && c.breakeven.within_lifetime === false
                ? ` · constant per-km emissions would cross at ≈ ${num(Math.round(c.breakeven.d_star_km / 1000) * 1000)} km`
                : ""}
            </span>
          </div>
        </>
      )}
      {b.results.length === 1 && (
        <div style={{ gridColumn: "span 3" }}>
          <span className="label">Comparison</span>
          <span className="sub">Add a second variant in the same functional unit to see the difference, breakeven and sensitivity.</span>
        </div>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ quality composition
const Q_ROWS: { key: "verified" | "proxy" | "adapted" | "estimated" | "user_assumption"; label: string; cls: string }[] = [
  { key: "verified", label: "VERIFIED", cls: "badge-verified" },
  { key: "proxy", label: "PROXY", cls: "badge-proxy" },
  { key: "adapted", label: "ADAPTED", cls: "badge-adapted" },
  { key: "estimated", label: "ESTIMATED", cls: "badge-estimated" },
  { key: "user_assumption", label: "USER ASSUMPTION", cls: "badge-user" },
];

function QualityPanel({ b }: { b: RunBundle }) {
  return (
    <Panel title="How much rests on what" sub="Shares of each lifecycle total (credits excluded). Labels overlap, so each is reported on its own. Neutral fills: solid verified, hatched proxy or adapted, dotted estimated, outlined user assumption.">
      <div className="qual-grid">
        {b.results.map((r) => {
          const q = r.quality_shares;
          const val = (k: (typeof Q_ROWS)[number]["key"]) => (k === "verified" ? (q.by_field.verification.verified ?? 0) : q[k]);
          return (
            <div key={r.run_id} className="stack" style={{ gap: 8 }}>
              <strong className="small" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i style={{ width: 9, height: 9, borderRadius: 3, background: b.colors[r.variant_id] }} />
                {b.names[r.variant_id]}
              </strong>
              {Q_ROWS.map((row) => {
                const v = val(row.key);
                if (row.key === "user_assumption" && v === 0) return null;
                return (
                  <div key={row.key} style={{ display: "grid", gridTemplateColumns: "132px 1fr 44px", alignItems: "center", gap: 10 }}>
                    <span className={`badge ${row.cls}`} style={{ justifySelf: "start" }}>
                      <i /> {row.label}
                    </span>
                    <span className="qtrack">
                      <span className={`qbar qbar-${row.key}`} style={{ width: `${v * 100}%` }} />
                    </span>
                    <span className="num small" style={{ textAlign: "right" }}>
                      {pct(v, 0)}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

// ------------------------------------------------------------------ tabs
function Overview({ b, stale, onSensitivity }: { b: RunBundle; stale: boolean; onSensitivity: () => void }) {
  const series = b.results.map((r) => ({ run: r, name: b.names[r.variant_id], color: b.colors[r.variant_id] }));
  const pair = pairOf(b);
  return (
    <div className="chart-grid">
      <div className="span-2">
        <LifecycleRibbon series={series} stale={stale} />
      </div>
      {pair ? <GapPanel b={b} /> : <QualityPanel b={b} />}
      <KeyFigures b={b} />
      {pair && b.comparison && b.tornado && (
        <>
          <Tornado data={b.tornado} />
          <Breakeven data={b.comparison} names={b.names} colors={b.colors} lifetimeKm={b.results[0].lifetime_km} />
        </>
      )}
      <div className="span-2">
        <ProvenanceTable b={b} limit={pair ? 4 : 6} />
      </div>
      <div className="span-2">
        <QualityBanner b={b} />
      </div>
      {pair && (
        <div className="span-2">
          <QualityPanel b={b} />
        </div>
      )}
      {pair && (
        <p className="small ink-2 span-2">
          Full-width tornado and breakeven, with the method note:{" "}
          <button type="button" className="link-btn" onClick={onSensitivity}>
            open Sensitivity
          </button>
          .
        </p>
      )}
    </div>
  );
}

function Sensitivity({ b }: { b: RunBundle }) {
  if (!b.comparison || !b.tornado)
    return (
      <Panel>
        <Empty icon="bars" title="Sensitivity needs a petrol and an EV run">
          Run the Nexon petrol and the Nexon.ev together to see what moves the difference and where the curves cross.
        </Empty>
      </Panel>
    );
  return (
    <div className="chart-grid">
      <div className="span-2">
        <Tornado data={b.tornado} />
      </div>
      <div className="span-2">
        <Breakeven data={b.comparison} names={b.names} colors={b.colors} lifetimeKm={b.results[0].lifetime_km} />
      </div>
      <p className="small ink-3 span-2">
        One-at-a-time over each parameter's sourced range. Parameters without a sourced range stay at base. Monte Carlo is a
        Phase 4 should-have and is not shown.
      </p>
    </div>
  );
}

function Inputs({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  const { stage: lens, setStage } = useStageLens();
  const [which, setWhich] = useState(b.results[0].run_id);
  const r = b.results.find((x) => x.run_id === which) ?? b.results[0];
  const fields = Object.keys(FIELD_LABEL) as (keyof QualityFields)[];
  const unsourced = r.inputs.filter((i) => !i.source).reduce((s, i) => s + i.share_of_total, 0);
  return (
    <div className="stack-lg">
      {b.results.length > 1 && (
        <Tabs segmented label="Vehicle" value={which} onChange={setWhich} items={b.results.map((x) => ({ value: x.run_id, label: b.names[x.variant_id] }))} />
      )}
      <Panel title="Inputs behind this result" sub={`${pct(unsourced, 0)} of the total rests on inputs with no source on record yet. Click a row to open it.`}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Stage</th>
                <th scope="col">Input</th>
                <th scope="col" className="r">kg CO2e</th>
                <th scope="col" className="r">Share</th>
                <th scope="col">Quality</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {r.inputs.map((i) => (
                <tr
                  key={i.code}
                  className={`clickable${lens === i.stage ? " lit" : lens ? " dim" : ""}`}
                  tabIndex={0}
                  onMouseEnter={() => setStage(i.stage)}
                  onMouseLeave={() => setStage(null)}
                  onClick={() => inspect({ kind: "input", input: i, run: r })}
                  onKeyDown={(e) => e.key === "Enter" && inspect({ kind: "input", input: i, run: r })}
                >
                  <td className="ink-3">{STAGE_LABEL[i.stage]}</td>
                  <th scope="row">{i.label}</th>
                  <td className="r">{Math.round(i.value).toLocaleString("en-GB")}</td>
                  <td className="r">{pct(i.share_of_total)}</td>
                  <td>
                    <QualityBadges quality={i.quality} />
                  </td>
                  <td className="ink-2 small">{i.source ? `${i.source.publisher ?? i.source.title} · ${i.source.locator}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Quality shares by field (V11)" sub="Within each field the values partition the total, so each row sums to 100%.">
        <div className="table-wrap">
          <table className="table">
            <tbody>
              {fields.map((f) => (
                <tr key={f}>
                  <th scope="row" style={{ width: 180 }}>
                    {FIELD_LABEL[f]}
                  </th>
                  <td className="ink-2">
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
      </Panel>
    </div>
  );
}

function Assumptions({ b }: { b: RunBundle }) {
  const { data } = useCatalog();
  const { inspect } = useInspector();
  const s = b.results[0].scenario;
  const pts = new Set(b.variants.map((v) => v.powertrain_code));
  const params = (data?.parameters ?? []).filter((p) => p.applies_to.length === 0 || p.applies_to.some((c) => pts.has(c)));
  return (
    <div className="chart-grid">
      <Panel title="Scenario of this run">
        <dl className="kv">
          <dt>Lifetime</dt>
          <dd>{km(s.lifetime_km)} over {s.years} years</dd>
          <dt>Grid over life</dt>
          <dd>{GRID_LABEL[s.grid_scenario]}</dd>
          <dt>Fuel blend</dt>
          <dd>{s.blend}</dd>
          <dt>Full chain</dt>
          <dd>{s.full_chain ? "On, both vehicles" : "Off: combustion CO2 on both sides"}</dd>
          <dt>Battery replacement</dt>
          <dd>{s.battery_replacement ? "One, at mid-life" : "None (base)"}</dd>
          <dt>Occupancy</dt>
          <dd>{s.occupancy}</dd>
          <dt>End of life</dt>
          <dd>Cut-off; credits reported separately</dd>
          <dt>Excluded</dt>
          <dd>Capital goods, infrastructure, impact categories other than climate change</dd>
        </dl>
      </Panel>
      <Panel title="Year gap" sub="Loss and grid years match where both are published.">
        <Banner tone="info" title="T&D losses FY 2023-24, grid factor FY 2025-26.">
          The gap is shown here and on the result until a matching CEA T&D figure is read.
        </Banner>
      </Panel>
      <div className="span-2">
        <Panel title="Parameters used">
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
                      <td className="ink-2 small">{p.source ? `${p.source.publisher ?? ""} ${p.source.edition ?? ""}`.trim() : "—"}</td>
                    </tr>
                  );
                })}
                {s.user_assumptions
                  .filter((c) => !params.some((p) => p.code === c))
                  .map((c) => {
                    const extra: Record<string, { label: string; unit: string }> = {
                      kerb_weight_kg: { label: "Petrol kerb weight", unit: "kg" },
                      refrigerant_charge: { label: "Petrol AC refrigerant charge", unit: "g" },
                    };
                    const meta = extra[c];
                    return (
                      <tr key={c}>
                        <th scope="row">{meta?.label ?? c.replace(/_/g, " ")}</th>
                        <td className="r">
                          {num(s.overrides[c])}
                          {meta ? ` ${meta.unit}` : ""}
                        </td>
                        <td>
                          <QualityBadges quality={null} userAssumption />
                        </td>
                        <td className="ink-3">—</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ canvas
export function ResultsCanvas({ onRun, canRun, running, hasVehicles, onEdit }: { onRun: () => void; canRun: boolean; running: boolean; hasVehicles: boolean; onEdit?: (tab: "scenario" | "data" | "parameters") => void }) {
  const { state, stale } = useAssessment();
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) ?? "overview";
  const setTab = (v: Tab) =>
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      n.set("tab", v);
      return n;
    }, { replace: true });
  const bundle = useRunBundle(state.runIds);
  const tabIdx = TABS.findIndex((t) => t.value === tab);
  const prevTab = useRef(tabIdx);
  useEffect(() => {
    prevTab.current = tabIdx;
  }, [tabIdx]);

  if (!hasVehicles)
    return (
      <div className="results">
        <Panel>
          <Empty icon="CAR" title="Start with step 1: choose the vehicles">
            Six segments × nine powertrains are mapped. The Tata Nexon petrol vs Nexon.ev pair is the planned MVP and the
            only pair that can be calculated in this build.
          </Empty>
        </Panel>
      </div>
    );
  if (state.runIds.length === 0)
    return (
      <div className="results">
        <Panel>
          <Empty
            icon="play"
            title="Run the scenario to see results"
            action={
              <button className="btn btn-primary" onClick={onRun} disabled={!canRun || running}>
                <Icon name="play" /> Run scenario
              </button>
            }
          >
            Work through the steps on the left. The lifecycle ribbon, stage split, sensitivity and breakeven appear here once
            every input is sourced or explicitly assumed and the run succeeds.
          </Empty>
        </Panel>
      </div>
    );

  // Keep showing the previous valid result while a re-run loads (no skeleton flash), but never an
  // empty bundle left over from before the first run.
  const b = bundle.data && bundle.data.results.length > 0 ? bundle.data : undefined;
  return (
    <div className="results" aria-busy={bundle.loading}>
      {stale && (
        <div className="stale-bar">
          <Banner tone="warning" title="Scenario changed since this run.">
            These results reflect the earlier scenario. Re-run to update them.
          </Banner>
          <button className="btn btn-primary" onClick={onRun} disabled={!canRun || running} aria-busy={running}>
            {running ? <span className="spinner" /> : <Icon name="refresh" />} Re-run
          </button>
        </div>
      )}
      {bundle.error && (bundle.error as { code?: string }).code === "NOT_FOUND" ? (
        <Panel>
          <Empty icon="refresh" title="These runs are no longer available" action={<button className="btn btn-primary" onClick={onRun} disabled={!canRun}>Re-run</button>}>
            {bundle.error.message} Your vehicles and parameters are kept.
          </Empty>
        </Panel>
      ) : bundle.error ? (
        <Panel>
          <ErrorState error={bundle.error} onRetry={bundle.reload} />
        </Panel>
      ) : !b ? (
        <Panel>
          <Loading label="Loading results" />
        </Panel>
      ) : (
        <>
          <Verdict b={b} />
          <RunContext b={b} onEdit={onEdit} />
          <Ledger b={b} stale={stale} />
          <div className="glass results-tabs">
            <Tabs label="Result views" value={tab} onChange={setTab} items={TABS} />
          </div>
          <AutoHeight className="results-panel-wrap">
          <div role="tabpanel" aria-label={TABS.find((t) => t.value === tab)?.label}>
            <SwapPanel id={tab} dir={TABS.findIndex((t) => t.value === tab) >= prevTab.current ? 1 : -1}>
              {tab === "overview" && <Overview b={b} stale={stale} onSensitivity={() => setTab("sensitivity")} />}
              {tab === "sensitivity" && <Sensitivity b={b} />}
              {tab === "inputs" && <Inputs b={b} />}
              {tab === "assumptions" && <Assumptions b={b} />}
            </SwapPanel>
          </div>
          </AutoHeight>
        </>
      )}
    </div>
  );
}
