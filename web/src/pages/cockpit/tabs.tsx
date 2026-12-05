import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { AutoHeight } from "../../components/animate/primitives";
import type { GridScenario, ParameterDef } from "../../api/types";
import { Icon, type IconName } from "../../components/Icon";
import { Banner, ErrorState, Loading, Range, Switch } from "../../components/ui";
import { DEFAULT_SCENARIO } from "../../context/AssessmentContext";
import { GRID_LABEL } from "../../lib/labels";
import { GROUPS, uniqueGaps, useBaselineGaps } from "./params";
import { GapRow, ParamRow } from "./rows";
import type { Simulation } from "./useSimulation";
import { VehicleStep } from "./VehicleStep";

/** Shared head for every setup tab: what this step decides, in one sentence. */
function TabHead({ title, lede, aside }: { title: string; lede: string; aside?: ReactNode }) {
  return (
    <header className="tab-head">
      <div>
        {/* Focus target after step navigation; -1 keeps it out of the tab order. */}
        <h2 tabIndex={-1}>{title}</h2>
        <p>{lede}</p>
      </div>
      {aside}
    </header>
  );
}

// ------------------------------------------------------------------ 1 · Vehicles
export function VehiclesTab() {
  return (
    <section className="tab-panel" aria-label="Vehicles">
      <TabHead
        title="Which vehicles are you comparing?"
        lede="Six segments aligned with India's regulatory categories. Only the planned MVP pair can be calculated in this build; other pairs show what data they still need."
      />
      <VehicleStep />
    </section>
  );
}

// ------------------------------------------------------------------ 2 · Scenario
const GRID_TEXT: Record<Exclude<GridScenario, "user_defined">, string> = {
  constant: "Holds the latest CEA factor (V22.0, FY 2025-26) for the whole vehicle life. The base case.",
  switch_to_renewables: "The grid factor declines each year (illustrative until the CEA NEP trajectory is sourced).",
  high_ambition: "A faster decline (illustrative). Uses the ITF tool's scenario names for comparability.",
};

const GRID_ICON: Record<Exclude<GridScenario, "user_defined">, IconName> = {
  constant: "grid",
  switch_to_renewables: "leaf",
  high_ambition: "use",
};

function moveRadio(e: KeyboardEvent<HTMLButtonElement>) {
  const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (delta === undefined) return;
  const group = e.currentTarget.closest('[role="radiogroup"]');
  const options = group ? Array.from(group.querySelectorAll<HTMLButtonElement>('button[role="radio"]')) : [];
  if (options.length < 2) return;
  e.preventDefault();
  const current = options.indexOf(e.currentTarget);
  const next = options[(current + delta + options.length) % options.length];
  next.focus();
  next.click();
}

function ChoiceCard({ on, title, text, onClick, icon }: { on: boolean; title: string; text: string; onClick: () => void; icon?: IconName }) {
  return (
    <button type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} className="choice-card" onClick={onClick} onKeyDown={moveRadio}>
      <span className="choice-top">
        {icon && <Icon name={icon} />}
        <strong>{title}</strong>
        <span className="radio-dot" aria-hidden="true" />
      </span>
      <span className="choice-text">{text}</span>
    </button>
  );
}

export function ScenarioTab({ sim }: { sim: Simulation }) {
  const { state, updateScenario, pts } = sim;
  const s = state.scenario;
  return (
    <section className="tab-panel" aria-label="Scenario">
      <TabHead
        title="Under which conditions?"
        lede="Choices that apply to both vehicles at once. Defaults are the Round 1 base case; anything you change is counted in the summary."
        aside={
          sim.switchChanges > 0 ? (
            <div className="tab-head-aside">
              <span className="small ink-3 num">
                {sim.switchChanges} change{sim.switchChanges === 1 ? "" : "s"} from base
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => updateScenario({ grid_scenario: DEFAULT_SCENARIO.grid_scenario, blend: DEFAULT_SCENARIO.blend, full_chain: false, battery_replacement: 0, occupancy: 1 })}>
                <Icon name="refresh" /> Back to base case
              </button>
            </div>
          ) : (
            <span className="small ink-3">Round 1 base case</span>
          )
        }
      />
      <div className="decision">
        <div className="decision-label">
          <h3>Grid over the vehicle's life</h3>
          <p>The single largest driver of the EV result.</p>
        </div>
        <div className="choice-grid" role="radiogroup" aria-label="Grid scenario">
          {(["constant", "switch_to_renewables", "high_ambition"] as const).map((g) => (
            <ChoiceCard key={g} icon={GRID_ICON[g]} on={s.grid_scenario === g} title={GRID_LABEL[g]} text={GRID_TEXT[g]} onClick={() => updateScenario({ grid_scenario: g })} />
          ))}
        </div>
      </div>
      {pts.has("ICE_PETROL") && (
        <div className="decision">
          <div className="decision-label">
            <h3>Ethanol blend</h3>
            <p>Only fossil carbon counts at the tailpipe; ethanol's combustion CO2 is biogenic.</p>
          </div>
          <div className="choice-grid" role="radiogroup" aria-label="Ethanol blend">
            {([
              ["E20", "E20 · reference", "MoPNG S.O. 860(E): up to 20% ethanol, RON 95, from 1 April 2026."],
              ["E10", "E10", "The earlier blend, for comparison with older studies."],
              ["E0", "E0", "Pure petrol, as a reference point only."],
            ] as const).map(([v, t, d]) => (
              <ChoiceCard key={v} icon="fuel" on={s.blend === v} title={t} text={d} onClick={() => updateScenario({ blend: v })} />
            ))}
          </div>
        </div>
      )}
      <div className="decision">
        <div className="decision-label">
          <h3>Boundary and battery</h3>
          <p>Both switches apply to both vehicles together.</p>
        </div>
        <div className="toggle-list">
          <div className="toggle-row">
            <div>
              <strong>Full chain</strong>
              <span>Adds well-to-tank, CH4/N2O and upstream electricity. Not reported until an Indian upstream electricity factor is sourced.</span>
              {s.full_chain && (
                <span className="toggle-warn">
                  <Icon name="alert" />
                  The upstream electricity factor has no source yet, so Missing data will block this run. It cannot be assumed.
                </span>
              )}
            </div>
            <Switch checked={s.full_chain} onChange={(v) => updateScenario({ full_chain: v })} label={<span className="sr-only">Full chain, both vehicles</span>} />
          </div>
          {pts.has("BEV") && (
            <div className="toggle-row">
              <div>
                <strong>One battery replacement</strong>
                <span>Never assumed by default. IIT Kanpur (2023) found +6.9% for a Nexon BEV.</span>
              </div>
              <Switch checked={s.battery_replacement === 1} onChange={(v) => updateScenario({ battery_replacement: v ? 1 : 0 })} label={<span className="sr-only">One battery replacement</span>} />
            </div>
          )}
        </div>
      </div>
      <div className="decision">
        <div className="decision-label">
          <h3>Occupancy</h3>
          <p>For the passenger-km view. 1 (driver only) reproduces the vehicle-km result.</p>
        </div>
        <div className="occupancy">
          <Range label="Occupancy" min={1} max={5} step={1} value={s.occupancy} onChange={(v) => updateScenario({ occupancy: v })} />
          <div className="occupancy-scale" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} data-on={s.occupancy === n}>
                {n}
              </span>
            ))}
          </div>
          <span className="small ink-3">
            {s.occupancy === 1
              ? "Results read per vehicle-km, matching the base case."
              : `Results read per passenger-km, divided by ${s.occupancy} occupants.`}
          </span>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ 3 · Missing data
export function DataTab({ sim }: { sim: Simulation }) {
  const { gaps, state, params } = sim;
  const baseline = useBaselineGaps(state.variantIds);
  const all = uniqueGaps(baseline.data).map((x) => ({ ...x, variant: x.scope === "scenario" ? "Both vehicles" : (sim.names[x.variantId] ?? "") }));
  const byCode = new Map(params.map((p) => [p.code, p]));
  const total = all.length;
  const done = Math.max(0, total - gaps.length);
  const catalog = sim.catalog.data?.parameters ?? [];
  const s = state.scenario;
  // Every assumption still in the scenario, resolved to its label and unit, so the
  // audit trail is readable before a run rather than only on the result.
  const assumptions = s.user_assumptions.map((code) => {
    const p = byCode.get(code) ?? catalog.find((x) => x.code === code);
    const gap = all.find((x) => x.g.code === code)?.g;
    return { code, label: p?.label ?? gap?.label ?? code, value: s.overrides[code], unit: p?.unit ?? gap?.unit ?? "" };
  });
  const clearAll = () => assumptions.forEach((a) => sim.setAssumption(a.code, null));
  return (
    <section className="tab-panel" aria-label="Missing data">
      <TabHead
        title="What is still missing?"
        lede="Inputs with no source on record. Official runs stay blocked until each is sourced. For an exploratory run you may enter an explicit assumption; it is labelled on every result."
      />
      {baseline.error || sim.coverage.error ? (
        <ErrorState error={baseline.error ?? sim.coverage.error!} onRetry={() => { baseline.reload(); sim.coverage.reload(); }} />
      ) : !baseline.data || !sim.coverage.data ? (
        <Loading label="Checking sources and coverage" />
      ) : (
        <>
          {total > 0 && (
            <div className="progress" aria-label={`${done} of ${total} gaps filled with assumptions`}>
              <div className="progress-bar">
                <span style={{ transform: `scaleX(${done / total})` }} />
              </div>
              <span className="small ink-2 num">
                {done} of {total} filled · {gaps.length} open
              </span>
            </div>
          )}
          {gaps.length === 0 && (
            <Banner tone="good" title={total ? "Coverage complete." : "No missing inputs."}>
              {total ? "Every input has a source or an explicit assumption." : "All required inputs are sourced for the selected vehicles and scenario."}
            </Banner>
          )}
          {/* Keep each gap in place when its status changes so the list remains easy to scan. */}
          {total > 0 && <div className="gap-list">
            {all.map(({ g, variant }) => {
              const p = byCode.get(g.code) ?? sim.catalog.data?.parameters.find((x) => x.code === g.code);
              return p ? <ParamRow key={g.code} p={p} hint={g.hint} /> : <GapRow key={g.code} g={g} variant={variant} />;
            })}
          </div>}
        </>
      )}
      {!baseline.error && !sim.coverage.error && baseline.data && sim.coverage.data && assumptions.length > 0 && (
        <section className="assume-review" aria-label="Assumptions you entered">
          <header>
            <div>
              <h3>Assumptions you entered</h3>
              <p className="small ink-3">Exploratory only. Every result built on these carries the USER ASSUMPTION label.</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>
              <Icon name="refresh" /> Clear all
            </button>
          </header>
          <ul>
            {assumptions.map((a) => (
              <li key={a.code}>
                <span>{a.label}</span>
                <span className="num ink-2">
                  {a.value ?? "—"} <span className="ink-3">{a.unit}</span>
                </span>
                <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`Clear ${a.label}`} onClick={() => sim.setAssumption(a.code, null)}>
                  <Icon name="x" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ 4 · Parameters
export function ParametersTab({ sim }: { sim: Simulation }) {
  const { params, state } = sim;
  const s = state.scenario;
  const byCode = new Map(params.map((p) => [p.code, p]));
  const groups = GROUPS.map((g) => ({ ...g, params: g.codes.map((c) => byCode.get(c)).filter((p): p is ParameterDef => !!p && p.status !== "source_required") })).filter((g) => g.params.length);
  const [active, setActive] = useState(groups[0]?.id ?? "life");
  const [onlyAdjusted, setOnlyAdjusted] = useState(false);
  const pill = useId();
  const grp = groups.find((g) => g.id === active) ?? groups[0];
  const isChanged = (p: ParameterDef) => (p.code === "lifetime_km" ? s.lifetime_km !== DEFAULT_SCENARIO.lifetime_km : p.code in s.overrides);
  const changedIn = (g: (typeof groups)[number]) => g.params.filter(isChanged).length;
  const shown = (onlyAdjusted && grp ? grp.params.filter(isChanged) : grp?.params) ?? [];
  const resetAll = () => {
    if (s.lifetime_km !== DEFAULT_SCENARIO.lifetime_km) sim.updateScenario({ lifetime_km: DEFAULT_SCENARIO.lifetime_km });
    sim.params.forEach((p) => {
      if (p.code !== "lifetime_km" && p.code in s.overrides) sim.setOverride(p.code, null);
    });
  };
  return (
    <section className="tab-panel" aria-label="Parameters">
      <TabHead
        title="Sourced values, and how far they may move"
        lede="Every value carries its source and quality labels. Sliders span each parameter's sourced range; the tornado on the Results tab uses the same ranges."
        aside={
          <div className="tab-head-aside">
            <Switch checked={onlyAdjusted} onChange={setOnlyAdjusted} label="Only adjusted" />
            {sim.paramChanges > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={resetAll}>
                <Icon name="refresh" /> Reset all
              </button>
            )}
          </div>
        }
      />
      <div className="param-layout">
        <nav className="param-nav" aria-label="Parameter groups">
          {groups.map((g) => {
            const c = changedIn(g);
            return (
              <button key={g.id} type="button" aria-current={g.id === active ? "true" : undefined} onClick={() => setActive(g.id)}>
                {g.id === active && <motion.span layoutId={`${pill}-pill`} className="param-nav-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span>{g.title}</span>
                <span className="ink-3 small">{c ? `${c} of ${g.params.length}` : `${g.params.length}`}</span>
              </button>
            );
          })}
        </nav>
        <AutoHeight>
        <motion.div
          key={`${active}-${onlyAdjusted}`}
          className="param-list"
          aria-label={grp?.title}
          initial="hide"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.04 } } }}
        >
          {shown.map((p) => (
            <motion.div key={p.code} variants={{ hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.28 } } }}>
              <ParamRow p={p} />
            </motion.div>
          ))}
          {shown.length === 0 && (
            <p className="param-empty">
              No adjusted values in this group.{" "}
              <button className="btn btn-ghost btn-sm" onClick={() => setOnlyAdjusted(false)}>
                Show all
              </button>
            </p>
          )}
        </motion.div>
        </AutoHeight>
      </div>
    </section>
  );
}
