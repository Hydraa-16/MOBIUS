import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Run } from "../../api/types";
import { Icon } from "../../components/Icon";
import { Banner, QualityBadges } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useData, useSource } from "../../context/DataContext";
import { ApiError } from "../../data/source";
import { km, num } from "../../lib/format";
import { GRID_LABEL } from "../../lib/labels";
import { GapList, useCoverage } from "./ParametersStep";

const POLL_MS = 300;
const TIMEOUT_MS = 125_000; // engine timeout is 120 s (architecture.md)

async function waitFor(get: () => Promise<Run>): Promise<Run> {
  const t0 = Date.now();
  for (;;) {
    const r = await get();
    if (r.status === "succeeded" || r.status === "failed") return r;
    if (Date.now() - t0 > TIMEOUT_MS) throw new ApiError(504, "ENGINE_TIMEOUT", "The run did not finish within 120 s.");
    await new Promise((res) => setTimeout(res, POLL_MS));
  }
}

export function ReviewStep() {
  const nav = useNavigate();
  const source = useSource();
  const { mode } = useData();
  const { state, setRuns } = useAssessment();
  const { data } = useCatalog();
  const cov = useCoverage(state.variantIds);
  const [phase, setPhase] = useState<"idle" | "running" | "error">("idle");
  const [error, setError] = useState<ApiError | Error | null>(null);
  if (!data) return null;

  const variants = data.variants.filter((v) => state.variantIds.includes(v.id));
  const names = Object.fromEntries(variants.map((v) => [v.id, `${v.model}${v.powertrain_code === "BEV" ? "" : " petrol"}`]));
  const s = state.scenario;
  const blocking = (cov.data ?? []).some((c) => !c.complete);
  const changed = data.parameters.filter((p) => p.code in s.overrides);
  const fus = new Set(
    variants.map((v) => data.segments.flatMap((x) => x.subcategories).find((x) => x.code === v.subcategory_code)?.functional_unit),
  );
  const fuMismatch = fus.size > 1;

  const run = async () => {
    setPhase("running");
    setError(null);
    try {
      const created = await Promise.all(variants.map((v) => source.createRun({ variant_id: v.id, scenario: s })));
      const done = await Promise.all(created.map((r) => waitFor(() => source.run(r.id))));
      const failed = done.find((r) => r.status === "failed");
      if (failed) throw new ApiError(500, failed.error?.code ?? "RUN_FAILED", failed.error?.message ?? "The run failed.");
      setRuns(done.map((r) => r.id));
      nav("/app/results");
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setPhase("error");
    }
  };

  return (
    <>
      {mode === "illustrative" && (
        <Banner tone="info" title="Exploratory scenario, illustrative data.">
          Results from this run come from an in-browser illustrative model, not the engine. They are labelled
          ILLUSTRATIVE everywhere and must not be quoted.
        </Banner>
      )}

      <section className="card stack-lg" aria-labelledby="rv-h">
        <h2 id="rv-h" style={{ fontSize: "var(--fs-lg)" }}>
          Review inputs
        </h2>
        <dl className="kv" style={{ gridTemplateColumns: "180px 1fr" }}>
          <dt>Vehicles</dt>
          <dd>{variants.map((v) => `${v.make} ${names[v.id]} (${v.variant})`).join(" · ")}</dd>
          <dt>Functional unit</dt>
          <dd>1 vehicle over {km(s.lifetime_km)}, reported per vehicle-km{s.occupancy > 1 ? ` and per passenger-km at occupancy ${s.occupancy}` : ""}</dd>
          <dt>Boundary</dt>
          <dd>Cradle-to-grave, seven stages. Capital goods and infrastructure excluded.</dd>
          <dt>Indicator</dt>
          <dd>Climate change, GWP100, IPCC AR6</dd>
          <dt>Grid</dt>
          <dd>{GRID_LABEL[s.grid_scenario]} · base CEA V22.0 (FY 2025-26)</dd>
          <dt>Fuel</dt>
          <dd>{s.blend}{s.blend === "E20" ? " reference scenario" : ""}</dd>
          <dt>Full chain</dt>
          <dd>{s.full_chain ? "On, both vehicles" : "Off (base case: combustion CO2 on both sides)"}</dd>
          <dt>Battery replacement</dt>
          <dd>{s.battery_replacement ? "One, at mid-life" : "None (base)"}</dd>
          <dt>Dataset version</dt>
          <dd>{s.dataset_version}</dd>
        </dl>
      </section>

      <section className="card stack" aria-labelledby="ch-h">
        <h2 id="ch-h" style={{ fontSize: "var(--fs-lg)" }}>
          Changes from defaults
        </h2>
        {changed.length === 0 && !Object.keys(s.overrides).length ? (
          <p className="muted">None. Every parameter is at its base value.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Input</th>
                  <th scope="col" className="r">Default</th>
                  <th scope="col" className="r">This run</th>
                  <th scope="col">Basis</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(s.overrides).map(([code, v]) => {
                  const p = data.parameters.find((x) => x.code === code);
                  const gap = cov.data?.flatMap((c) => c.gaps).find((g) => g.code === code);
                  const label = p?.label ?? gap?.label ?? code;
                  const unit = p?.unit ?? gap?.unit ?? "";
                  const ua = s.user_assumptions.includes(code);
                  return (
                    <tr key={code}>
                      <th scope="row">{label}</th>
                      <td className="r">{p?.base !== null && p?.base !== undefined ? `${num(p.base)} ${unit}` : "—"}</td>
                      <td className="r">
                        {num(v)} {unit}
                      </td>
                      <td>{ua ? <QualityBadges quality={null} userAssumption /> : <span className="badge badge-plain">ADJUSTED</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card stack" aria-labelledby="gap-h">
        <h2 id="gap-h" style={{ fontSize: "var(--fs-lg)" }}>
          Warnings and coverage
        </h2>
        {fuMismatch && (
          <Banner tone="critical" title="Different functional units.">
            These vehicles cannot be compared (V13).
          </Banner>
        )}
        <Banner tone="info" title="Year gap.">
          T&D losses are FY 2023-24 while the grid factor is FY 2025-26. The gap is shown on the result.
        </Banner>
        {cov.data && <GapList coverage={cov.data} names={names} />}
      </section>

      {phase === "error" && error && (
        <Banner tone="critical" title={(error as ApiError).code ?? "Run failed"}>
          {error.message}
        </Banner>
      )}

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={() => nav("/app/assess/parameters")} disabled={phase === "running"}>
          <Icon name="arrowLeft" /> Parameters
        </button>
        <div className="row">
          {blocking && <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>Resolve every SOURCE REQUIRED input to run</span>}
          <button
            className="btn btn-primary"
            onClick={run}
            disabled={blocking || fuMismatch || phase === "running" || !cov.data || mode === "cached"}
            aria-busy={phase === "running"}
          >
            {phase === "running" ? (
              <>
                <span className="spinner" style={{ width: 14, height: 14 }} /> Calculating…
              </>
            ) : (
              <>
                <Icon name="play" /> Run assessment
              </>
            )}
          </button>
        </div>
      </div>
      {mode === "cached" && (
        <p className="subtle" style={{ fontSize: "var(--fs-xs)", textAlign: "right" }}>
          CACHED mode replays stored runs only. New calculations need the LIVE stack.
        </p>
      )}
    </>
  );
}
