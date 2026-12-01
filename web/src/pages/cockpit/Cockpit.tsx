import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TopBar } from "../../components/AppShell";
import { Icon } from "../../components/Icon";
import { Banner, ErrorState, Loading, ModeBanner, Panel } from "../../components/ui";
import { useData } from "../../context/DataContext";
import { StageLensProvider } from "../../context/StageLens";
import { GRID_LABEL } from "../../lib/labels";
import { displayName } from "../../lib/names";
import { ResultsCanvas } from "./ResultsCanvas";
import { DataTab, ParametersTab, ScenarioTab, VehiclesTab } from "./tabs";
import { TABS, useSimulation, type Simulation, type TabId } from "./useSimulation";

/** Marks the shell while the phone run bar exists, so the top bar can drop its duplicate status. */
function HasRunbar() {
  useEffect(() => {
    document.body.classList.add("has-runbar");
    return () => document.body.classList.remove("has-runbar");
  }, []);
  return null;
}

/**
 * The five steps. A locked step stays focusable: pressing it explains what unblocks it, instead of
 * being a dead button a keyboard user can never reach.
 */
function StepTabs({ sim, active, go }: { sim: Simulation; active: TabId; go: (t: TabId) => void }) {
  const [hint, setHint] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);
  // A new step answers the question, so the previous explanation no longer applies.
  useEffect(() => setHint(null), [active]);
  // Keep the active step visible on narrow screens after Next, Edit or a successful run.
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>('[aria-current="step"]');
    if (typeof current?.scrollIntoView === "function") current.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);
  const lockedReason = (id: TabId) =>
    id === "results" ? "Results opens after a run. Fill any open input, then run the scenario." : "Choose a vehicle first: the remaining steps need one.";
  return (
    <div className="step-tabs-wrap">
      <nav ref={nav} className="glass step-tabs" aria-label="Simulation steps">
        {TABS.map((t) => {
          const st = sim.tabState[t.id];
          const locked = st === "locked";
          return (
            <button
              key={t.id}
              type="button"
              className="step-tab"
              aria-current={active === t.id ? "step" : undefined}
              aria-disabled={locked || undefined}
              data-state={st}
              title={locked ? "Not available yet" : undefined}
              onClick={() => (locked ? setHint(lockedReason(t.id)) : go(t.id))}
            >
            <span className="step-tab-num" aria-hidden="true">
              {/* Desktop shows a check or lock; phones always show the number so tabs stay distinguishable. */}
              <span className="n">{t.n}</span>
              {st === "done" && active !== t.id && <Icon name="check" className="mark" />}
              {st === "locked" && <Icon name="lock" className="mark" />}
            </span>
            <span className="step-tab-label">
              <span className="sr-only">Step {t.n}: </span>
              {t.label}
            </span>
            {st === "attention" && (
              <span className="step-tab-flag" aria-label={t.id === "results" ? "out of date" : "needs input"}>
                {t.id === "results" ? "stale" : sim.gaps.length}
              </span>
            )}
          </button>
        );
        })}
      </nav>
      {hint && (
        <p className="step-hint" role="status">
          <Icon name="info" />
          {hint}
        </p>
      )}
    </div>
  );
}

function Summary({ sim, go, onRun }: { sim: Simulation; go: (t: TabId) => void; onRun: () => void }) {
  const s = sim.state.scenario;
  const reviewStatus = !sim.variants.length
    ? "choose a vehicle"
    : sim.gaps.length
      ? `${sim.gaps.length} open input${sim.gaps.length === 1 ? "" : "s"}`
      : sim.blockReason
        ? "run unavailable"
        : "ready to run";
  const rows: { tab: TabId; label: string; value: string; warn?: boolean }[] = [
    { tab: "vehicles", label: "Vehicles", value: sim.variants.length ? sim.variants.map((v) => displayName(v)).join(" vs ") : "None chosen" },
    {
      tab: "scenario",
      label: "Scenario",
      value: `${GRID_LABEL[s.grid_scenario]} grid${sim.pts.has("ICE_PETROL") ? ` · ${s.blend}` : ""} · full chain ${s.full_chain ? "on" : "off"}${s.battery_replacement ? " · battery replaced" : ""}`,
    },
    {
      tab: "data",
      label: "Missing data",
      value: sim.gaps.length ? `${sim.gaps.length} open · ${s.user_assumptions.length} assumed` : `Complete · ${s.user_assumptions.length} assumed`,
      warn: sim.gaps.length > 0,
    },
    { tab: "parameters", label: "Parameters", value: sim.paramChanges ? `${sim.paramChanges} adjusted from base` : "All at base values" },
  ];
  const details = rows.map((r) => (
    <div key={r.tab}>
      <dt>{r.label}</dt>
      <dd data-warn={r.warn}>
        <span>{r.value}</span>
        {sim.variants.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(r.tab)} aria-label={`Edit ${r.label}`}>
            Edit
          </button>
        )}
      </dd>
    </div>
  ));
  return (
    <>
    <aside className="glass summary summary-desktop" aria-label="Simulation summary">
      <header>
        <h2>Summary</h2>
        <span className="small ink-3">{s.dataset_version}</span>
      </header>
      <dl>
        {details}
      </dl>
      <footer>
        <span className={`run-status ${sim.status.cls}`} role="status">
          <span className="dot" style={{ ["--c" as string]: sim.status.c }} />
          {sim.status.text}
        </span>
        {sim.blockReason && <p className="small ink-3">{sim.blockReason}.</p>}
        <button className="btn btn-primary" onClick={onRun} disabled={!sim.canRun} aria-busy={sim.running}>
          {sim.running ? <span className="spinner" /> : <Icon name="play" />} {sim.runLabel}
        </button>
      </footer>
    </aside>
    <details className="glass summary-mobile">
      <summary>
        <span><strong>Review setup</strong><small>{sim.variants.length} vehicle{sim.variants.length === 1 ? "" : "s"} · {reviewStatus}</small></span>
        <Icon name="chevron" />
      </summary>
      <dl>{details}</dl>
    </details>
    </>
  );
}

/** The simulation: five tabs, one decision per screen, with a live summary and the run gate beside them. */
export function Cockpit() {
  const { mode, reason } = useData();
  const sim = useSimulation();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const main = useRef<HTMLDivElement>(null);

  const fallback: TabId = !sim.variants.length ? "vehicles" : sim.state.runIds.length ? "results" : sim.gaps.length ? "data" : "scenario";
  const requested = params.get("step") as TabId | null;
  const active: TabId = requested && TABS.some((t) => t.id === requested) && sim.tabState[requested] !== "locked" ? requested : fallback;
  const idx = TABS.findIndex((t) => t.id === active);
  // Pin the tab in the URL on arrival so later state changes (choosing a vehicle, filling a gap)
  // never move the user to another tab; only explicit navigation does.
  useEffect(() => {
    if (sim.catalog.data && requested !== active) setParams((prev) => { const n = new URLSearchParams(prev); n.set("step", active); return n; }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.catalog.data, active]);

  const go = (t: TabId) => {
    setParams((prev) => { const n = new URLSearchParams(prev); n.set("step", t); return n; });
    // jsdom and some embedded webviews have no scrollIntoView; navigation still works without it.
    if (typeof main.current?.scrollIntoView === "function") main.current.scrollIntoView({ block: "start", behavior: "smooth" });
    // Land keyboard and screen-reader users on the new step's question, not back at the top of the page.
    window.setTimeout(() => main.current?.querySelector<HTMLElement>(".tab-panel h2")?.focus(), 0);
  };
  const onRun = async () => {
    if (await sim.run()) nav("/app?step=results");
  };
  const prev = idx > 0 ? TABS[idx - 1] : null;
  const next = idx < TABS.length - 1 ? TABS[idx + 1] : null;
  const nextLocked = next ? sim.tabState[next.id] === "locked" : true;

  return (
    <StageLensProvider>
      <TopBar
        title="Simulation"
        crumbs={[{ to: "/", label: "MOBIUS" }, { label: "Simulation" }]}
        actions={
          <>
            <span className="chip dataset-chip" title="Dataset version these runs use">
              <Icon name="database" style={{ width: 14, height: 14 }} />
              {sim.state.scenario.dataset_version}
            </span>
            <span className={`run-status ${sim.status.cls}`} role="status">
              <span className="dot" style={{ ["--c" as string]: sim.status.c }} />
              {sim.status.text}
            </span>
          </>
        }
      />
      <main className="page page-pad" id="main" ref={main}>
        {mode && mode !== "live" && (
          <div className="glass" style={{ overflow: "hidden", borderRadius: "var(--r-md)" }}>
            <ModeBanner mode={mode} reason={reason} />
          </div>
        )}
        {sim.catalog.error ? (
          <Panel>
            <ErrorState error={sim.catalog.error} onRetry={sim.catalog.reload} />
          </Panel>
        ) : !sim.catalog.data ? (
          <Panel>
            <Loading label="Loading taxonomy and parameters" />
          </Panel>
        ) : (
          <>
            <StepTabs sim={sim} active={active} go={go} />
            {sim.error && (
              <Banner tone="critical" title={sim.error.code ?? "Run failed"}>
                {sim.error.message}
              </Banner>
            )}
            {active === "results" ? (
              <ResultsCanvas onRun={onRun} canRun={sim.canRun} running={sim.running} hasVehicles={sim.variants.length > 0} onEdit={go} />
            ) : (
              <div className="sim-layout">
                <div className="sim-main" role="tabpanel" aria-label={TABS[idx].label}>
                  {active === "vehicles" && <VehiclesTab />}
                  {active === "scenario" && <ScenarioTab sim={sim} />}
                  {active === "data" && <DataTab sim={sim} />}
                  {active === "parameters" && <ParametersTab sim={sim} />}
                  <div className="step-nav">
                    {prev ? (
                      <button className="btn btn-glass" onClick={() => go(prev.id)}>
                        <Icon name="arrowLeft" /> {prev.label}
                      </button>
                    ) : (
                      <span />
                    )}
                    {next && next.id !== "results" ? (
                      <button className="btn btn-primary" onClick={() => go(next.id)} disabled={nextLocked}>
                        Next: {next.label} <Icon name="arrowRight" />
                      </button>
                    ) : sim.tabState.results !== "locked" ? (
                      <button className="btn btn-glass" onClick={() => go("results")}>
                        View results <Icon name="arrowRight" />
                      </button>
                    ) : (
                      <span className="small ink-3">
                        {sim.gaps.length
                          ? `Resolve ${sim.gaps.length} open input${sim.gaps.length === 1 ? "" : "s"} in Missing data before running.`
                          : sim.blockReason
                            ? `${sim.blockReason}.`
                            : "Run the scenario to unlock Results."}
                      </span>
                    )}
                  </div>
                </div>
                <Summary sim={sim} go={go} onRun={onRun} />
              </div>
            )}
            {sim.variants.length > 0 && active !== "results" && (
              <>
                <HasRunbar />
                <div className="glass glass-raised mobile-runbar">
                  <span className={`run-status ${sim.status.cls}`}>
                    <span className="dot" style={{ ["--c" as string]: sim.status.c }} />
                    {sim.status.text}
                  </span>
                  <button className="btn btn-primary btn-sm" onClick={onRun} disabled={!sim.canRun} aria-label="Run scenario (sticky)">
                    {sim.running ? <span className="spinner" /> : <Icon name="play" />} {sim.runLabel === "Re-run" ? "Re-run" : "Run"}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </main>
    </StageLensProvider>
  );
}
