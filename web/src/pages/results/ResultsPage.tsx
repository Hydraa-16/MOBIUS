import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Page } from "../../components/AppShell";
import { Icon } from "../../components/Icon";
import { Banner, Empty, ErrorState, Loading, Tabs } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { km } from "../../lib/format";
import { RunStrip } from "./RunStrip";
import { AssumptionsTab } from "./tabs/AssumptionsTab";
import { LifecycleTab } from "./tabs/LifecycleTab";
import { OverviewTab } from "./tabs/OverviewTab";
import { SensitivityTab } from "./tabs/SensitivityTab";
import { SourcesTab } from "./tabs/SourcesTab";
import { useRunBundle } from "./useRunBundle";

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
            {tab === "overview" && <OverviewTab b={b} />}
            {tab === "lifecycle" && <LifecycleTab b={b} />}
            {tab === "sensitivity" && <SensitivityTab b={b} />}
            {tab === "assumptions" && <AssumptionsTab b={b} />}
            {tab === "sources" && <SourcesTab b={b} />}
          </div>
        </>
      )}
    </Page>
  );
}

