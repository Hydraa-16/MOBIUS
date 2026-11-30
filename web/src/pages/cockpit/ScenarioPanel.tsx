import { useEffect, useState } from "react";
import type { Coverage, CoverageGap, ParameterDef } from "../../api/types";
import { Icon } from "../../components/Icon";
import { Banner, ParamStatusBadge, QualityBadges, Range, Switch, Tabs } from "../../components/ui";
import { DEFAULT_SCENARIO, useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useInspector } from "../../context/InspectorContext";
import { num } from "../../lib/format";
import { GRID_LABEL } from "../../lib/labels";
import { namesById } from "../../lib/names";
import { GROUPS, uniqueGaps, validate } from "./params";

function ParamRow({ p }: { p: ParameterDef }) {
  const { state, setOverride, setAssumption, updateScenario } = useAssessment();
  const { inspect } = useInspector();
  const s = state.scenario;
  const required = p.status === "source_required";
  const current = p.code === "lifetime_km" ? s.lifetime_km : (s.overrides[p.code] ?? p.base);
  const [draft, setDraft] = useState(current === null || current === undefined ? "" : String(current));
  // Keep the field in step with outside changes (example loader, reset).
  useEffect(() => {
    if (document.activeElement?.id === `p-${p.code}`) return; // never rewrite what the user is typing
    setDraft(current === null || current === undefined ? "" : String(current));
  }, [current, p.code]);
  const value = draft === "" ? NaN : Number(draft);
  const error = draft === "" ? (required ? null : "Enter a number.") : validate(value, p.unit);
  const ranged = p.low !== null && p.high !== null && p.low !== p.high;
  const outside = !error && ranged && (value < p.low! || value > p.high!);
  const changed = !required && p.base !== null && Number.isFinite(value) && value !== p.base;
  const filled = required && draft !== "" && !error;
  const id = `p-${p.code}`;

  const commit = (raw: string) => {
    setDraft(raw);
    const v = raw === "" ? NaN : Number(raw);
    if (raw !== "" && validate(v, p.unit)) return;
    if (required) return setAssumption(p.code, raw === "" ? null : v);
    if (p.code === "lifetime_km") return updateScenario({ lifetime_km: v });
    setOverride(p.code, v === p.base ? null : v);
  };

  return (
    <div className="prow" id={`param-${p.code}`} data-changed={changed} data-required={required} data-filled={filled}>
      <div className="prow-top">
        <label htmlFor={id}>{p.label}</label>
        <input
          id={id}
          className="input"
          inputMode="decimal"
          value={draft}
          placeholder={required ? "Assume…" : undefined}
          aria-invalid={!!error}
          aria-describedby={`${id}-unit ${id}-meta${error ? ` ${id}-err` : ""}`}
          onChange={(e) => commit(e.target.value.trim())}
        />
        <span className="prow-unit" id={`${id}-unit`}>
          {p.unit}
        </span>
      </div>
      {ranged && (
        <div className="prow-range">
          <span>{num(p.low!)}</span>
          <Range
            label={`${p.label} within sourced range`}
            min={p.low!}
            max={p.high!}
            step={p.step}
            value={Number.isFinite(value) ? value : (p.base ?? p.low!)}
            onChange={(v) => commit(String(v))}
          />
          <span>{num(p.high!)}</span>
        </div>
      )}
      <div className="prow-meta" id={`${id}-meta`}>
        {filled ? <QualityBadges quality={null} userAssumption /> : <ParamStatusBadge status={p.status} />}
        {changed && <span className="badge">ADJUSTED</span>}
        <button
          type="button"
          className="src"
          title={p.why}
          onClick={() =>
            inspect({ kind: "parameter", parameter: p, value: Number.isFinite(value) ? value : undefined, userAssumption: filled })
          }
        >
          {p.source ? `${p.source.publisher ?? p.source.title}${p.source.edition ? ` · ${p.source.edition}` : ""}` : "No source yet"}
        </button>
        {changed && (
          <button type="button" className="btn btn-ghost btn-sm" style={{ marginLeft: "auto", height: 22 }} onClick={() => commit(String(p.base))}>
            Reset
          </button>
        )}
      </div>
      {error && (
        <span className="field-error" id={`${id}-err`}>
          {error}
        </span>
      )}
      {outside && <span className="field-help">Outside the sourced range: allowed, flagged on the result.</span>}
      {required && !filled && <span className="why">{p.why}</span>}
    </div>
  );
}

function GapRow({ g, variant }: { g: CoverageGap; variant: string }) {
  const { state, setAssumption } = useAssessment();
  const v = state.scenario.overrides[g.code];
  const filled = v !== undefined;
  return (
    <div className="gap" data-filled={filled}>
      <div className="gap-top">
        <span>
          {g.label} <span className="ink-3" style={{ fontWeight: 500 }}>· {variant}</span>
        </span>
        {filled ? <QualityBadges quality={null} userAssumption /> : <span className="badge badge-source_required"><i /> SOURCE REQUIRED</span>}
      </div>
      <span className="field-help">{g.reason}</span>
      {g.assumable ? (
        <div className="input-unit" style={{ maxWidth: 220 }}>
          <input
            className="input"
            inputMode="decimal"
            aria-label={`Assumption for ${g.label}`}
            placeholder="Assume…"
            defaultValue={v ?? ""}
            onChange={(e) => {
              const raw = e.target.value.trim();
              const n = Number(raw);
              if (raw === "") setAssumption(g.code, null);
              else if (!validate(n, g.unit ?? "")) setAssumption(g.code, n);
            }}
          />
          <span className="unit">{g.unit}</span>
        </div>
      ) : (
        <span className="field-help" style={{ color: "#f6a3a3" }}>
          Cannot be assumed. Turn the scenario off or source the factor.
        </span>
      )}
    </div>
  );
}

export function ScenarioPanel({ coverage }: { coverage: Coverage[] | undefined }) {
  const { state, updateScenario, reset } = useAssessment();
  const { data } = useCatalog();
  if (!data) return null;
  const s = state.scenario;
  const variants = data.variants.filter((v) => state.variantIds.includes(v.id));
  const names = namesById(variants);
  const pts = new Set(variants.map((v) => v.powertrain_code));
  const applies = (p: ParameterDef) => p.applies_to.length === 0 || p.applies_to.some((c) => pts.has(c));
  const paramCodes = new Set(data.parameters.map((p) => p.code));
  // Scenario-wide gaps (e.g. full chain) arrive once per vehicle; show and count each code once.
  const gaps = uniqueGaps(coverage).map((x) => ({ g: x.g, variant: x.scope === "scenario" ? "Both vehicles" : (names[x.variantId] ?? "") }));
  const nonParamGaps = gaps.filter(({ g }) => !paramCodes.has(g.code));
  const openParamGaps = gaps.filter(({ g }) => paramCodes.has(g.code)).length;
  const openTotal = gaps.length;
  // Every departure from the base scenario counts: parameter overrides, lifetime and each switch.
  const changes =
    Object.keys(s.overrides).filter((k) => !s.user_assumptions.includes(k)).length +
    Number(s.lifetime_km !== DEFAULT_SCENARIO.lifetime_km) +
    Number(s.grid_scenario !== DEFAULT_SCENARIO.grid_scenario) +
    Number(s.blend !== DEFAULT_SCENARIO.blend) +
    Number(s.full_chain !== DEFAULT_SCENARIO.full_chain) +
    Number(s.battery_replacement !== DEFAULT_SCENARIO.battery_replacement) +
    Number(s.occupancy !== DEFAULT_SCENARIO.occupancy);

  return (
    <aside className="glass scenario" aria-label="Scenario">
      <header className="panel-head" style={{ paddingBottom: 12, borderBottom: "1px solid var(--glass-edge)" }}>
        <div>
          <h2>Scenario</h2>
          <p className="sub">
            {changes} change{changes === 1 ? "" : "s"} from base · {s.user_assumptions.length} assumption{s.user_assumptions.length === 1 ? "" : "s"}
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={reset} title="Clear vehicles, changes and assumptions">
          <Icon name="refresh" /> Reset
        </button>
      </header>
      <div className="scenario-scroll">
        <section className="scenario-section" aria-label="Scenario switches">
          <div className="field">
            <span className="field-label">Grid over vehicle life</span>
            <Tabs
              segmented
              label="Grid scenario"
              value={s.grid_scenario}
              onChange={(v) => updateScenario({ grid_scenario: v })}
              items={(["constant", "switch_to_renewables", "high_ambition"] as const).map((v) => ({ value: v, label: GRID_LABEL[v] }))}
            />
            <span className="field-help">Base holds CEA V22.0 constant. Declining trajectories are illustrative until the CEA NEP trajectory is sourced.</span>
          </div>
          {pts.has("ICE_PETROL") && (
            <div className="field">
              <span className="field-label">Ethanol blend</span>
              <Tabs
                segmented
                label="Ethanol blend"
                value={s.blend}
                onChange={(v) => updateScenario({ blend: v })}
                items={(["E20", "E10", "E0"] as const).map((v) => ({ value: v, label: v === "E20" ? "E20 · reference" : v }))}
              />
            </div>
          )}
          <Switch checked={s.full_chain} onChange={(v) => updateScenario({ full_chain: v })} label="Full chain, both vehicles" />
          {pts.has("BEV") && (
            <Switch
              checked={s.battery_replacement === 1}
              onChange={(v) => updateScenario({ battery_replacement: v ? 1 : 0 })}
              label="One battery replacement"
            />
          )}
          <div className="field">
            <span className="field-label">
              <span>Occupancy · passenger-km view</span>
              <span className="num ink-2">{s.occupancy}</span>
            </span>
            <Range label="Occupancy" min={1} max={5} step={1} value={s.occupancy} onChange={(v) => updateScenario({ occupancy: v })} />
          </div>
        </section>

        <section className="scenario-section" aria-label="Coverage">
          <h3>
            Coverage
            <span className="count">{openTotal === 0 ? "complete" : `${openTotal} open`}</span>
          </h3>
          {openTotal === 0 ? (
            <Banner tone="good" title="Coverage complete.">
              Every input has a source or an explicit assumption.
            </Banner>
          ) : (
            <Banner tone="warning" title={`${openTotal} input${openTotal === 1 ? "" : "s"} need a source.`}>
              Runs stay blocked until each is sourced or, for an exploratory run, assumed.
              {openParamGaps > 0 && " Parameter gaps are highlighted below."}
            </Banner>
          )}
          {nonParamGaps.map(({ g, variant }) => (
            <GapRow key={g.code} g={g} variant={variant} />
          ))}
        </section>

        {variants.length > 0 &&
          GROUPS.map((grp) => {
            const params = grp.codes
              .map((c) => data.parameters.find((p) => p.code === c))
              .filter((p): p is ParameterDef => !!p && applies(p));
            if (!params.length) return null;
            return (
              <section key={grp.id} className="scenario-section" aria-label={grp.title}>
                <h3>{grp.title}</h3>
                {params.map((p) => (
                  <ParamRow key={p.code} p={p} />
                ))}
              </section>
            );
          })}
      </div>
    </aside>
  );
}
