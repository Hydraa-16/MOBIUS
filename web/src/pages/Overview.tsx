import { Link } from "react-router-dom";
import { Page } from "../components/AppShell";
import { ExamplePicker } from "../components/ExamplePicker";
import { Icon } from "../components/Icon";
import { Banner } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import { useCatalog } from "../context/CatalogContext";
import { useData } from "../context/DataContext";

export function Overview() {
  const { mode } = useData();
  const { state } = useAssessment();
  const { data } = useCatalog();
  const count = (t: string) => data?.pairs.filter((p) => p.tier === t).length ?? 0;
  return (
    <Page title="Overview" lede="Trace · assess · compare · decide. One fully validated, reproducible assessment before many partial ones.">
      {mode === "cached" && (
        <Banner tone="warning" title="CACHED mode.">
          The API is not reachable, so MOBIUS is replaying stored, verified runs. New calculations are disabled.
        </Banner>
      )}
      <ExamplePicker />
      <div className="grid grid-3">
        <div className="card stack">
          <span className="eyebrow">Assess</span>
          <h3>{state.runIds.length ? "Continue your assessment" : "Start an assessment"}</h3>
          <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
            Vehicle, parameters, review, results. Parameters keep their values when you go back.
          </p>
          <div className="row">
            <Link className="btn btn-primary btn-sm" to={state.runIds.length ? "/app/results" : "/app/assess"}>
              {state.runIds.length ? "Open results" : "Assess a vehicle"} <Icon name="arrowRight" />
            </Link>
            {state.variantIds.length > 0 && (
              <Link className="btn btn-secondary btn-sm" to="/app/assess/parameters">
                Edit parameters
              </Link>
            )}
          </div>
        </div>
        <div className="card stack">
          <span className="eyebrow">Coverage</span>
          <h3>6 segments × 9 powertrains</h3>
          <dl className="kv" style={{ gridTemplateColumns: "1fr auto" }}>
            <dt>Tier A · planned MVP</dt>
            <dd className="num">{count("A")} pairs</dd>
            <dt>Tier B · stretch goal</dt>
            <dd className="num">{count("B")} pairs</dd>
            <dt>Tier C · data pending</dt>
            <dd className="num">{count("C")} pairs</dd>
          </dl>
        </div>
        <div className="card stack">
          <span className="eyebrow">Method</span>
          <h3>Cradle-to-grave · GWP100</h3>
          <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
            Unmodified openLCA engine. Immutable dataset versions. Every result tied to a hashed run snapshot.
          </p>
          <Link className="btn btn-ghost btn-sm" to="/app/methodology" style={{ width: "fit-content" }}>
            Read the methodology <Icon name="arrowRight" />
          </Link>
        </div>
      </div>
      <Banner tone="info" title="Status.">
        No comparison has been calculated or validated on the engine yet. Until the calculation protocol runs on pinned
        inputs and passes V1–V18, no lifecycle total, saving or percentage is quoted.
      </Banner>
    </Page>
  );
}
