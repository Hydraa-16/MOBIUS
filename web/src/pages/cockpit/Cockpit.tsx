import { useCallback, useEffect, useRef, useState } from "react";
import { TopBar } from "../../components/AppShell";
import { Icon } from "../../components/Icon";
import { Banner, Empty, ErrorState, Loading, ModeBanner, Panel } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useData, useSource } from "../../context/DataContext";
import { StageLensProvider } from "../../context/StageLens";
import { EXAMPLES } from "../../data/examples";
import type { ApiError } from "../../data/source";
import { displayName } from "../../lib/names";
import { SERIES_COLOR } from "../results/useRunBundle";
import { runAll, uniqueGaps, useCoverage } from "./params";
import { ResultsCanvas } from "./ResultsCanvas";
import { ScenarioPanel } from "./ScenarioPanel";
import { VehiclePicker } from "./VehiclePicker";

/** Marks the shell while the phone run bar exists, so the top bar can drop its duplicate status. */
function HasRunbar() {
  useEffect(() => {
    document.body.classList.add("has-runbar");
    return () => document.body.classList.remove("has-runbar");
  }, []);
  return null;
}

/** The simulation cockpit: scenario and results side by side (Figure 7a + 7b of the abstract). */
export function Cockpit() {
  const source = useSource();
  const { mode, reason } = useData();
  const catalog = useCatalog();
  const { state, setRuns, stale, loadExample, toggleVariant } = useAssessment();
  const coverage = useCoverage(state.variantIds);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<(Error & { code?: string }) | null>(null);
  const vehiclesBtn = useRef<HTMLButtonElement>(null);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const variants = (catalog.data?.variants ?? []).filter((v) => state.variantIds.includes(v.id));
  const open = uniqueGaps(coverage.data).length;
  const fus = new Set(
    variants.map((v) => catalog.data?.segments.flatMap((x) => x.subcategories).find((x) => x.code === v.subcategory_code)?.functional_unit),
  );
  const blockReason =
    variants.length === 0
      ? "Choose a vehicle first"
      : fus.size > 1
        ? "Different functional units cannot be compared (V13)"
        : !coverage.data
          ? "Checking coverage"
          : open > 0
            ? `${open} input${open === 1 ? "" : "s"} still need a source or assumption`
            : mode === "cached"
              ? "CACHED mode replays stored runs only"
              : null;
  const canRun = blockReason === null && !running;

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      const done = await runAll(source, state.variantIds, state.scenario);
      setRuns(done.map((r) => r.id));
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setRunning(false);
    }
  };

  const status = running
    ? { cls: "", c: "var(--accent)", text: "Calculating…" }
    : stale
      ? { cls: "stale", c: "var(--warn)", text: "Scenario changed · re-run" }
      : state.runIds.length
        ? { cls: "", c: "var(--good)", text: `${state.runIds.length} run${state.runIds.length === 1 ? "" : "s"} up to date` }
        : { cls: "", c: "var(--ink-3)", text: "Not run yet" };

  return (
    <StageLensProvider>
      <TopBar
        title="Simulation cockpit"
        crumbs={[{ to: "/", label: "MOBIUS" }, { label: "Cockpit" }]}
        center={
          <>
            {variants.map((v) => (
              <span key={v.id} className="chip">
                <span className="swatch" style={{ ["--c" as string]: v.powertrain_code === "BEV" ? SERIES_COLOR.BEV : SERIES_COLOR.ICE }} />
                {v.make} {displayName(v)}
                <span className="meta">{v.sub_type ?? v.variant}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ ["--h" as string]: "22px", marginRight: -6 }}
                  aria-label={`Remove ${displayName(v)}`}
                  onClick={() => toggleVariant(v.id)}
                >
                  <Icon name="x" />
                </button>
              </span>
            ))}
            <button ref={vehiclesBtn} type="button" className="btn btn-glass btn-sm" aria-expanded={pickerOpen} aria-haspopup="dialog" onClick={() => setPickerOpen((o) => !o)}>
              <Icon name="CAR" /> {variants.length ? "Vehicles" : "Choose vehicles"}
            </button>
          </>
        }
        actions={
          <>
            <span className="chip dataset-chip" title="Dataset version these runs use">
              <Icon name="database" style={{ width: 14, height: 14 }} />
              {state.scenario.dataset_version}
            </span>
            <span className={`run-status ${status.cls}`} role="status">
              <span className="dot" style={{ ["--c" as string]: status.c }} />
              {status.text}
            </span>
            <button className="btn btn-primary" onClick={run} disabled={!canRun} title={blockReason ?? "Run this scenario for the selected vehicles"} aria-busy={running}>
              {running ? <span className="spinner" /> : <Icon name="play" />} {stale || state.runIds.length ? "Re-run" : "Run scenario"}
            </button>
          </>
        }
      />
      {pickerOpen && <VehiclePicker anchor={vehiclesBtn.current} onClose={closePicker} />}
      <main className="page page-pad" id="main">
        {mode && mode !== "live" && (
          <div className="glass" style={{ overflow: "hidden", borderRadius: "var(--r-md)" }}>
            <ModeBanner mode={mode} reason={reason} />
          </div>
        )}
        {blockReason && variants.length > 0 && !running && (
          <p className="small ink-3" role="note" style={{ margin: "-2px 4px 0" }}>
            Run blocked: {blockReason}.
          </p>
        )}
        {error && (
          <Banner tone="critical" title={error.code ?? "Run failed"}>
            {error.message}
          </Banner>
        )}
        {catalog.error ? (
          <Panel>
            <ErrorState error={catalog.error} onRetry={catalog.reload} />
          </Panel>
        ) : !catalog.data ? (
          <Panel>
            <Loading label="Loading taxonomy and parameters" />
          </Panel>
        ) : variants.length === 0 ? (
          <Panel>
            <Empty
              icon="CAR"
              title="Choose the vehicles to simulate"
              action={
                <div className="row" style={{ justifyContent: "center" }}>
                  <button className="btn btn-primary" onClick={() => setPickerOpen(true)}>
                    <Icon name="CAR" /> Choose vehicles
                  </button>
                  {mode === "illustrative" &&
                    EXAMPLES.map((e) => (
                      <button key={e.id} className="btn btn-glass" onClick={() => loadExample(e)}>
                        <Icon name="play" /> Load example: {e.label}
                      </button>
                    ))}
                </div>
              }
            >
              Six segments × nine powertrains are mapped. The Tata Nexon petrol vs Nexon.ev pair is the planned MVP and the
              only pair that can be calculated in this build.
            </Empty>
          </Panel>
        ) : (
          <>
            <HasRunbar />
            <div className="cockpit">
              <ScenarioPanel coverage={coverage.data} />
              <ResultsCanvas onRun={run} canRun={canRun} running={running} />
            </div>
            {/* Phone only: keeps run state and Re-run in reach while the scenario is edited below the results. */}
            <div className="glass glass-raised mobile-runbar">
              <span className={`run-status ${status.cls}`}>
                <span className="dot" style={{ ["--c" as string]: status.c }} />
                {status.text}
              </span>
              <button className="btn btn-primary btn-sm" onClick={run} disabled={!canRun} aria-label="Run scenario (sticky)">
                {running ? <span className="spinner" /> : <Icon name="play" />} {stale || state.runIds.length ? "Re-run" : "Run"}
              </button>
            </div>
          </>
        )}
      </main>
    </StageLensProvider>
  );
}
