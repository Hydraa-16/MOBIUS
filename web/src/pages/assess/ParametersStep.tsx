import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Coverage, CoverageGap, ParameterDef } from "../../api/types";
import { Icon } from "../../components/Icon";
import { Banner, ParamStatusBadge, QualityBadges, Switch, Tabs } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useSource } from "../../context/DataContext";
import { useInspector } from "../../context/InspectorContext";
import { num } from "../../lib/format";
import { GRID_LABEL } from "../../lib/labels";
import { useAsync } from "../../lib/useAsync";

const GROUPS: { title: string; codes: string[] }[] = [
  { title: "Lifetime", codes: ["lifetime_km"] },
  { title: "Electricity (EV use phase)", codes: ["grid_ef", "lambda_td", "eta_batt", "eta_chg"] },
  { title: "Fuel (petrol use phase)", codes: ["fe_test", "k_rw", "density", "ef_fuel", "ncv"] },
  { title: "Battery", codes: ["battery_kwh", "battery_ef"] },
];

/** Physical bounds used for field validation (not the sourced range). */
const BOUNDS: Record<string, [number, number]> = {
  fraction: [0, 1],
  ratio: [0.3, 1.5],
  "km/kWh": [1, 20],
  "km/L": [3, 40],
  "kg/L": [0.6, 0.9],
  km: [10_000, 600_000],
  "kg CO2/kWh": [0, 2],
  "kg CO2e/kWh": [10, 500],
  kWh: [1, 200],
  kg: [300, 4000],
  g: [100, 2000],
};

export function validate(value: number, unit: string): string | null {
  if (!Number.isFinite(value)) return "Enter a number.";
  const b = BOUNDS[unit];
  if (b && (value < b[0] || value > b[1])) return `Must be between ${num(b[0])} and ${num(b[1])} ${unit}.`;
  if (unit === "fraction" && value === 0) return "Must be greater than 0.";
  return null;
}

export function useCoverage(variantIds: string[]) {
  const source = useSource();
  const { state } = useAssessment();
  const s = state.scenario;
  return useAsync<Coverage[]>(
    () => Promise.all(variantIds.map((id) => source.coverage(id, s))),
    [source, variantIds.join(","), s.user_assumptions.join(","), s.full_chain],
  );
}

function ParamField({ p }: { p: ParameterDef }) {
  const { state, setOverride, setAssumption, updateScenario } = useAssessment();
  const { inspect } = useInspector();
  const s = state.scenario;
  const isAssumption = p.status === "source_required";
  const current = p.code === "lifetime_km" ? s.lifetime_km : (s.overrides[p.code] ?? p.base);
  const [draft, setDraft] = useState<string>(current === null || current === undefined ? "" : String(current));
  const value = draft === "" ? NaN : Number(draft);
  const error = draft === "" ? (isAssumption ? null : "Enter a number.") : validate(value, p.unit);
  const outside = !error && p.low !== null && p.high !== null && (value < p.low || value > p.high);
  const changed = !isAssumption && p.base !== null && Number.isFinite(value) && value !== p.base;
  const id = `p-${p.code}`;

  const commit = (raw: string) => {
    setDraft(raw);
    const v = raw === "" ? NaN : Number(raw);
    const err = raw === "" ? null : validate(v, p.unit);
    if (err) return;
    if (isAssumption) return setAssumption(p.code, raw === "" ? null : v);
    if (p.code === "lifetime_km") return updateScenario({ lifetime_km: v });
    setOverride(p.code, v === p.base ? null : v);
  };

  return (
    <div className="param" data-changed={changed || (isAssumption && draft !== "")} id={`param-${p.code}`}>
      <div className="field-label">
        <label htmlFor={id}>{p.label}</label>
        <span className="row" style={{ gap: 6 }}>
          {isAssumption && draft !== "" ? (
            <QualityBadges quality={null} userAssumption />
          ) : (
            <ParamStatusBadge status={p.status} />
          )}
          {changed && <span className="badge badge-plain">ADJUSTED</span>}
        </span>
      </div>
      <div className="input-unit">
        <input
          id={id}
          className="input"
          inputMode="decimal"
          value={draft}
          placeholder={isAssumption ? "Enter an explicit assumption" : undefined}
          aria-invalid={!!error}
          aria-describedby={`${id}-help${error ? ` ${id}-err` : ""}`}
          onChange={(e) => commit(e.target.value.trim())}
        />
        <span className="unit">{p.unit}</span>
      </div>
      {p.low !== null && p.high !== null && p.low !== p.high && (
        <>
          <input
            type="range"
            aria-label={`${p.label} within sourced range`}
            min={p.low}
            max={p.high}
            step={p.step}
            value={Number.isFinite(value) ? Math.min(Math.max(value, p.low), p.high) : (p.base ?? p.low)}
            onChange={(e) => commit(e.target.value)}
          />
          <div className="param-range">
            <span>
              {num(p.low)} {p.unit}
            </span>
            <span>sourced range</span>
            <span>
              {num(p.high)} {p.unit}
            </span>
          </div>
        </>
      )}
      {error && (
        <span className="field-error" id={`${id}-err`}>
          {error}
        </span>
      )}
      {outside && <span className="field-help">Outside the sourced range. Allowed, but flagged on the result.</span>}
      <span className="field-help" id={`${id}-help`}>
        {p.why}
      </span>
      <div className="row" style={{ gap: 8 }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => inspect({ kind: "parameter", parameter: p, value: Number.isFinite(value) ? value : undefined, userAssumption: isAssumption && draft !== "" })}>
          <Icon name="link" /> {p.source ? `${p.source.publisher ?? p.source.title}${p.source.edition ? `, ${p.source.edition}` : ""}` : "No source yet"}
        </button>
        {changed && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => commit(String(p.base))}>
            Reset to {num(p.base!)}
          </button>
        )}
      </div>
    </div>
  );
}

export function GapList({ coverage, names }: { coverage: Coverage[]; names: Record<string, string> }) {
  const { state, setAssumption } = useAssessment();
  const { data } = useCatalog();
  const paramCodes = new Set((data?.parameters ?? []).map((p) => p.code));
  const gaps = coverage.flatMap((c) => c.gaps.map((g) => ({ ...g, variant: names[c.variant_id] })));
  const unique = gaps.filter((g, i) => gaps.findIndex((x) => x.code === g.code) === i);
  if (unique.length === 0)
    return (
      <Banner tone="good" title="Coverage complete.">
        Every input has a source or an explicit assumption.
      </Banner>
    );
  return (
    <div className="stack">
      <Banner tone="warning" title={`${unique.length} input${unique.length === 1 ? "" : "s"} still need a source.`}>
        The run is blocked until each one is sourced or, for an exploratory run only, filled with an explicit assumption.
      </Banner>
      {unique.map((g: CoverageGap & { variant: string }) => (
        <div key={g.code} className="param">
          <div className="field-label">
            <span>
              {g.label} <span className="subtle">· {g.variant}</span>
            </span>
            <span className="badge badge-source_required">SOURCE REQUIRED</span>
          </div>
          <span className="field-help">{g.reason}</span>
          {g.assumable && paramCodes.has(g.code) ? (
            <a className="btn btn-ghost btn-sm" style={{ width: "fit-content" }} href={`#param-${g.code}`}>
              Go to parameter <Icon name="arrowRight" />
            </a>
          ) : g.assumable ? (
            <div className="input-unit" style={{ maxWidth: 280 }}>
              <input
                className="input"
                inputMode="decimal"
                aria-label={`Assumption for ${g.label}`}
                placeholder="Enter an explicit assumption"
                defaultValue={state.scenario.overrides[g.code] ?? ""}
                onChange={(e) => {
                  const v = e.target.value.trim();
                  const n = Number(v);
                  if (v === "") setAssumption(g.code, null);
                  else if (!validate(n, g.unit ?? "")) setAssumption(g.code, n);
                }}
              />
              <span className="unit">{g.unit}</span>
            </div>
          ) : (
            <span className="field-help">Cannot be assumed. Turn the scenario off or source the factor.</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function ParametersStep() {
  const nav = useNavigate();
  const { state, updateScenario } = useAssessment();
  const { data } = useCatalog();
  const cov = useCoverage(state.variantIds);
  if (!data) return null;
  const variants = data.variants.filter((v) => state.variantIds.includes(v.id));
  const pts = new Set(variants.map((v) => v.powertrain_code));
  const applies = (p: ParameterDef) => p.applies_to.length === 0 || p.applies_to.some((c) => pts.has(c));
  const names = Object.fromEntries(variants.map((v) => [v.id, `${v.model}${v.powertrain_code === "BEV" ? "" : " petrol"}`]));
  const s = state.scenario;

  return (
    <>
      <section className="card stack-lg" aria-labelledby="sc-h">
        <h2 id="sc-h" style={{ fontSize: "var(--fs-lg)" }}>
          Scenario
        </h2>
        <div className="grid grid-2">
          <div className="field">
            <span className="field-label">Grid over vehicle life</span>
            <Tabs
              segmented
              label="Grid scenario"
              value={s.grid_scenario}
              onChange={(v) => updateScenario({ grid_scenario: v })}
              items={(["constant", "switch_to_renewables", "high_ambition"] as const).map((v) => ({ value: v, label: GRID_LABEL[v] }))}
            />
            <span className="field-help">
              Base case holds the latest CEA version constant. Declining trajectories use ITF scenario names; their sourced
              trajectory (CEA National Electricity Plan) is pending, so they are illustrative.
            </span>
          </div>
          {pts.has("ICE_PETROL") && (
            <div className="field">
              <span className="field-label">Ethanol blend</span>
              <Tabs
                segmented
                label="Ethanol blend"
                value={s.blend}
                onChange={(v) => updateScenario({ blend: v })}
                items={(["E20", "E10", "E0"] as const).map((v) => ({ value: v, label: v === "E20" ? "E20 (reference)" : v }))}
              />
              <span className="field-help">
                E20 per MoPNG S.O. 860(E). Ethanol combustion CO2 is biogenic. The E20 fuel-economy adjustment is an
                ESTIMATED step not yet modelled.
              </span>
            </div>
          )}
          <div className="field">
            <Switch
              checked={s.full_chain}
              onChange={(v) => updateScenario({ full_chain: v })}
              label="Full-chain scenario (both vehicles)"
            />
            <span className="field-help">
              Adds well-to-tank, CH4/N2O and upstream electricity to both sides at once. Not reported without an Indian
              upstream electricity factor.
            </span>
          </div>
          {pts.has("BEV") && (
            <div className="field">
              <Switch
                checked={s.battery_replacement === 1}
                onChange={(v) => updateScenario({ battery_replacement: v ? 1 : 0 })}
                label="One battery replacement"
              />
              <span className="field-help">Never assumed by default. IIT Kanpur (2023) found +6.9% for a Nexon BEV.</span>
            </div>
          )}
          <div className="field">
            <label className="field-label" htmlFor="occ">
              Occupancy (passenger-km view)
              <span className="num muted">{s.occupancy}</span>
            </label>
            <input
              id="occ"
              type="range"
              min={1}
              max={5}
              step={1}
              value={s.occupancy}
              onChange={(e) => updateScenario({ occupancy: Number(e.target.value) })}
            />
            <span className="field-help">Base 1 (driver only) reproduces the vehicle-km result. Tested from 1 to 5.</span>
          </div>
        </div>
      </section>

      <section className="card stack-lg" aria-labelledby="cov-h">
        <h2 id="cov-h" style={{ fontSize: "var(--fs-lg)" }}>
          Coverage check
        </h2>
        {cov.data ? <GapList coverage={cov.data} names={names} /> : cov.error ? <Banner tone="critical">{cov.error.message}</Banner> : null}
      </section>

      {GROUPS.map((g) => {
        const params = g.codes.map((c) => data.parameters.find((p) => p.code === c)).filter((p): p is ParameterDef => !!p && applies(p));
        if (!params.length) return null;
        return (
          <section key={g.title} className="card stack" aria-label={g.title}>
            <h2 style={{ fontSize: "var(--fs-lg)" }}>{g.title}</h2>
            <div className="param-group">
              {params.map((p) => (
                <ParamField key={p.code} p={p} />
              ))}
            </div>
          </section>
        );
      })}

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={() => nav("/app/assess/vehicle")}>
          <Icon name="arrowLeft" /> Vehicle
        </button>
        <button className="btn btn-primary" onClick={() => nav("/app/assess/review")}>
          Next: review <Icon name="arrowRight" />
        </button>
      </div>
    </>
  );
}
