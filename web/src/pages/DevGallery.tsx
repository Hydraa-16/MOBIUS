// Development-only component gallery (/app/dev). Not routed in production builds.
// Use it to check a component in every state before using it on a page.
import { useState, type ReactNode } from "react";
import type { QualityFields } from "../api/types";
import { Page } from "../components/AppShell";
import { Breakeven } from "../components/charts/Breakeven";
import { StackedStages } from "../components/charts/StackedStages";
import { StageBars } from "../components/charts/StageBars";
import { Tornado } from "../components/charts/Tornado";
import { Icon, type IconName } from "../components/Icon";
import {
  Banner,
  Empty,
  ErrorState,
  Loading,
  ModeBanner,
  PairBadge,
  ParamStatusBadge,
  QualityBadges,
  Stepper,
  Switch,
  Tabs,
} from "../components/ui";
import { EXAMPLES } from "../data/examples";
import { VARIANTS } from "../data/fixtures";
import { compare, computeResult, tornado } from "../data/model";
import { DEFAULT_SCENARIO } from "../context/AssessmentContext";
import { namesById } from "../lib/names";
import { useAsync } from "../lib/useAsync";

const Q = (p: Partial<QualityFields>): QualityFields => ({
  source_type: "government",
  verification: "unverified",
  origin: "india",
  transformation: "none",
  estimation_basis: "measured",
  publication_status: "draft",
  ...p,
});

const ICONS: IconName[] = ["2W", "3W", "CAR", "BUS", "LGV", "MHGV", "materials", "components", "assembly", "distribution", "use", "maintenance", "end_of_life", "overview", "assess", "compare", "database", "methodology", "reports", "curator", "arrowRight", "check", "alert", "info", "x", "external", "search", "play", "refresh", "link", "table", "chart", "download"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card stack">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export function DevGallery() {
  const [tab, setTab] = useState("overview");
  const [seg, setSeg] = useState("a");
  const [on, setOn] = useState(true);
  const charts = useAsync(async () => {
    const scenario = { ...DEFAULT_SCENARIO, ...EXAMPLES[0].scenario };
    const [ice, ev] = VARIANTS;
    const [ri, re] = await Promise.all([computeResult("dev-ice", ice, scenario), computeResult("dev-ev", ev, scenario)]);
    return {
      results: [ri, re],
      names: namesById(VARIANTS),
      comparison: compare({ result: ri, variant: ice }, { result: re, variant: ev }),
      tornado: tornado(ev, ice, scenario),
    };
  }, []);

  return (
    <Page title="Component gallery" lede="Development only. Every design-system piece in its states, on the real tokens.">
      <Section title="Mode banners">
        <ModeBanner mode="live" />
        <ModeBanner mode="cached" reason="API unreachable" />
        <ModeBanner mode="illustrative" />
      </Section>
      <Section title="Buttons">
        <div className="row">
          <button className="btn btn-primary">
            Primary <Icon name="arrowRight" />
          </button>
          <button className="btn btn-secondary">Secondary</button>
          <button className="btn btn-ghost">Ghost</button>
          <button className="btn btn-secondary btn-icon" aria-label="Next">
            <Icon name="arrowRight" />
          </button>
          <button className="btn btn-primary btn-sm">Small</button>
          <button className="btn btn-primary" disabled>
            Disabled
          </button>
        </div>
      </Section>
      <Section title="Quality badges (derived from the six fields)">
        <div className="stack">
          <QualityBadges quality={Q({ verification: "verified" })} />
          <QualityBadges quality={Q({ source_type: "peer_reviewed", origin: "foreign_or_generic" })} />
          <QualityBadges quality={Q({ source_type: "industry", origin: "foreign_or_generic", transformation: "adapted" })} />
          <QualityBadges quality={Q({ transformation: "derived" })} />
          <QualityBadges quality={Q({ source_type: "team", estimation_basis: "estimated" })} />
          <QualityBadges quality={Q({ publication_status: "placeholder" })} />
          <QualityBadges quality={null} />
          <QualityBadges quality={null} userAssumption />
          <div className="row">
            <ParamStatusBadge status="sourced" />
            <ParamStatusBadge status="assumption" />
            <ParamStatusBadge status="source_required" />
            <PairBadge status="planned_mvp" />
            <PairBadge status="stretch_goal" />
            <PairBadge status="data_pending" />
          </div>
        </div>
      </Section>
      <Section title="Banners">
        <Banner tone="info" title="Info.">Neutral context.</Banner>
        <Banner tone="good" title="Good.">Coverage complete.</Banner>
        <Banner tone="warning" title="Warning.">Assumptions changed since this run.</Banner>
        <Banner tone="critical" title="Critical.">Not comparable.</Banner>
      </Section>
      <Section title="Controls">
        <Tabs label="Tabs" value={tab} onChange={setTab} items={[{ value: "overview", label: "Overview" }, { value: "lifecycle", label: "Lifecycle" }, { value: "sensitivity", label: "Sensitivity" }]} />
        <Tabs segmented label="Segmented" value={seg} onChange={setSeg} items={[{ value: "a", label: "Constant" }, { value: "b", label: "Switch to renewables" }, { value: "c", label: "High ambition", disabled: true }]} />
        <Switch checked={on} onChange={setOn} label="Switch" />
        <Stepper current="parameters" maxReached={1} steps={[{ key: "vehicle", label: "Vehicle", href: "/app/dev" }, { key: "parameters", label: "Parameters" }, { key: "review", label: "Review" }]} />
        <div className="grid grid-2">
          <div className="field">
            <label className="field-label" htmlFor="g1">Number with unit</label>
            <div className="input-unit">
              <input id="g1" className="input" defaultValue="0.675" />
              <span className="unit">kg CO2/kWh</span>
            </div>
            <span className="field-help">Help text.</span>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="g2">Invalid</label>
            <input id="g2" className="input" defaultValue="1.4" aria-invalid />
            <span className="field-error">Must be between 0 and 1 fraction.</span>
          </div>
        </div>
      </Section>
      <Section title="States">
        <div className="grid grid-3">
          <div className="card card-tight">
            <Loading />
          </div>
          <div className="card card-tight">
            <Empty icon="chart" title="Empty">Nothing here yet.</Empty>
          </div>
          <div className="card card-tight">
            <ErrorState error={Object.assign(new Error("/api/v1/runs is not available on this API yet."), { code: "NOT_AVAILABLE" })} onRetry={() => {}} />
          </div>
        </div>
      </Section>
      <Section title="Icons">
        <div className="row" style={{ gap: 16 }}>
          {ICONS.map((i) => (
            <span key={i} className="stack" style={{ justifyItems: "center", gap: 4, width: 72 }}>
              <Icon name={i} width={22} height={22} />
              <code style={{ fontSize: 10 }}>{i}</code>
            </span>
          ))}
        </div>
      </Section>
      {charts.data && (
        <>
          <StackedStages series={charts.data.results.map((r) => ({ run: r, name: charts.data!.names[r.variant_id] }))} />
          <StageBars series={charts.data.results.map((r) => ({ run: r, name: charts.data!.names[r.variant_id] }))} colors={["var(--series-ice)", "var(--series-ev)"]} />
          <Tornado data={charts.data.tornado} />
          <Breakeven data={charts.data.comparison} names={charts.data.names} colors={{ [VARIANTS[0].id]: "var(--series-ice)", [VARIANTS[1].id]: "var(--series-ev)" }} lifetimeKm={150_000} />
        </>
      )}
    </Page>
  );
}
