import { useMemo, useState } from "react";
import { Page } from "../components/AppShell";
import { Icon } from "../components/Icon";
import { InfoTip } from "../components/Tip";
import { Empty, ErrorState, Loading, Panel, ParamStatusBadge, QualityBadges, Tabs } from "../components/ui";
import { useCatalog } from "../context/CatalogContext";
import { useInspector } from "../context/InspectorContext";
import { num } from "../lib/format";
import { POWERTRAIN_SHORT } from "../lib/labels";
import { labelsFor } from "../lib/quality";
import seed from "../data/seedRecords.generated.json";
import { SeedRecords } from "./database/SeedRecords";
import { CountingNumber, Reveal } from "../components/animate/primitives";
import type { IconName } from "../components/Icon";

/** One overview figure. Pressing a card with a filter applies it to the table below. */
function StatCard({ icon, value, label, note, tone, active, onClick }: { icon: IconName; value: number; label: string; note: string; tone: "ink" | "good" | "warn" | "bad"; active?: boolean; onClick?: () => void }) {
  const body = (
    <>
      <span className="db-stat-icon" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <span className="db-stat-value">
        <CountingNumber value={value} />
      </span>
      <span className="db-stat-label">{label}</span>
      <span className="db-stat-note">{note}</span>
    </>
  );
  return onClick ? (
    <button type="button" className="db-stat dither-dots" data-tone={tone} aria-pressed={active} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="db-stat dither-dots" data-tone={tone}>
      {body}
    </div>
  );
}

const FILTERS = ["ALL", "VERIFIED", "PEER_REVIEWED", "INDUSTRY", "PROXY", "ESTIMATED", "SOURCE_REQUIRED"] as const;
type Filter = (typeof FILTERS)[number];

/** Catalogue of seed parameters. Process and factor records arrive with Track 1's endpoints. */
export function Database() {
  const cat = useCatalog();
  const { inspect } = useInspector();
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("ALL");
  const [view, setView] = useState<"inputs" | "seed">("inputs");
  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return (cat.data?.parameters ?? []).filter((p) => {
      if (needle && !`${p.label} ${p.code} ${p.source?.title ?? ""} ${p.source?.publisher ?? ""}`.toLowerCase().includes(needle)) return false;
      if (f === "ALL") return true;
      if (f === "SOURCE_REQUIRED") return p.status === "source_required";
      return p.quality ? labelsFor(p.quality).includes(f) : false;
    });
  }, [cat.data, q, f]);
  const all = cat.data?.parameters ?? [];
  const unverifiedCount = all.filter((p) => p.quality?.verification === "unverified").length;
  const sourceRequiredCount = all.filter((p) => p.status === "source_required").length;
  const sourcedCount = all.filter((p) => p.status === "sourced").length;
  const verifiedCount = all.filter((p) => p.quality && labelsFor(p.quality).includes("VERIFIED")).length;

  const openRecord = (parameter: (typeof rows)[number]) => inspect({ kind: "parameter", parameter });

  return (
    <Page title="Lifecycle database" crumbs={[{ to: "/", label: "MOBIUS" }, { label: "Database" }]}>
      <div className="db-views">
        <Tabs
          label="Database view"
          value={view}
          onChange={setView}
          items={[
            { value: "inputs", label: `Simulation inputs · ${all.length}` },
            { value: "seed", label: `Seed records (${seed.dataset_version}) · ${seed.records.length}` },
          ]}
        />
      </div>
      {view === "seed" ? (
        <Panel title="Curated seed records" sub={
            <>
              As entered in data/records, with source and quality fields
              <InfoTip label="About the seed records" title="Seed records">
                Every number as the tracks entered it, with its source document, page and quality fields. Open a row for the locator, range,
                alternatives and notes.
              </InfoTip>
            </>
          }>
          <SeedRecords />
        </Panel>
      ) : (
      <>
      {cat.data && (
        <Reveal onMount className="db-overview" aria-label="Dataset overview">
          <div className="db-stats">
            <StatCard icon="database" value={all.length} label="Parameters" note="Inputs the simulation reads" tone="ink" active={f === "ALL"} onClick={() => setF("ALL")} />
            <StatCard icon="check" value={verifiedCount} label="Verified" note="Primary source checked" tone="good" active={f === "VERIFIED"} onClick={() => setF("VERIFIED")} />
            <StatCard icon="info" value={unverifiedCount} label="Unverified" note="Primary read pending" tone="warn" />
            <StatCard icon="alert" value={sourceRequiredCount} label="Source required" note="Blocks official runs" tone="bad" active={f === "SOURCE_REQUIRED"} onClick={() => setF("SOURCE_REQUIRED")} />
          </div>
          <div className="db-coverage" role="img" aria-label={`${sourcedCount} of ${all.length} parameters have a source; ${sourceRequiredCount} still need one.`}>
            <span className="db-coverage-bar">
              <i data-k="sourced" style={{ flex: sourcedCount }} />
              <i data-k="other" style={{ flex: Math.max(0, all.length - sourcedCount - sourceRequiredCount) }} />
              <i data-k="required" style={{ flex: sourceRequiredCount }} />
            </span>
            <span className="db-coverage-legend">
              <span><i data-k="sourced" /> {sourcedCount} with a source</span>
              {all.length - sourcedCount - sourceRequiredCount > 0 && <span><i data-k="other" /> {all.length - sourcedCount - sourceRequiredCount} default or assumed</span>}
              <span><i data-k="required" /> {sourceRequiredCount} need a source</span>
            </span>
          </div>
        </Reveal>
      )}
      <Panel
        title={`${rows.length} record${rows.length === 1 ? "" : "s"}`}
        sub={
          <>
            Open a row to see its source
            <InfoTip label="About this dataset" title="A working dataset">
              Review status is shown on every record. Values marked unverified still need primary-source review.
            </InfoTip>
          </>
        }
        actions={
          <div className="filters database-toolbar">
            <div className="search-wrap database-search">
              <Icon name="search" />
              <input className="input input-search" type="search" placeholder="Search records or sources" aria-label="Search the database" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="database-quality-tabs"><Tabs segmented label="Quality filter" value={f} onChange={setF} items={FILTERS.map((x) => ({ value: x, label: x === "ALL" ? "All" : x.replace("_", " ") }))} /></div>
            <label className="database-quality-select">Quality
              <select className="input" aria-label="Quality filter" value={f} onChange={(e) => setF(e.target.value as Filter)}>
                {FILTERS.map((x) => <option key={x} value={x}>{x === "ALL" ? "All records" : x.replace("_", " ")}</option>)}
              </select>
            </label>
            {(q || f !== "ALL") && <button className="btn btn-glass btn-sm database-clear" type="button" onClick={() => { setQ(""); setF("ALL"); }}>Clear filters</button>}
          </div>
        }
      >
        {cat.error ? (
          <ErrorState error={cat.error} onRetry={cat.reload} />
        ) : !cat.data ? (
          <Loading />
        ) : rows.length === 0 ? (
          <Empty icon="search" title="No matching records">
            Try another search or clear the quality filter.
          </Empty>
        ) : (
          <>
          <div className="table-wrap database-desktop-table">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Parameter</th>
                  <th scope="col">Applies to</th>
                  <th scope="col" className="r">Base</th>
                  <th scope="col" className="r">Sourced range</th>
                  <th scope="col">Quality</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.code} className="clickable" tabIndex={0} aria-label={`Inspect ${p.label}`} onClick={() => openRecord(p)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openRecord(p); } }}>
                    <th scope="row">
                      {p.label}
                      <div className="hash">{p.code}</div>
                    </th>
                    <td className="ink-2">{p.applies_to.length ? p.applies_to.map((c) => POWERTRAIN_SHORT[c]).join(", ") : "All"}</td>
                    <td className="r">{p.base === null ? "—" : `${num(p.base)} ${p.unit}`}</td>
                    <td className="r ink-2">{p.low !== null && p.high !== null && p.low !== p.high ? `${num(p.low)} – ${num(p.high)}` : "—"}</td>
                    <td>{p.status === "sourced" ? <QualityBadges quality={p.quality} /> : <ParamStatusBadge status={p.status} />}</td>
                    <td className="ink-2 small">{p.source ? `${p.source.publisher ?? p.source.title}${p.source.edition ? ` · ${p.source.edition}` : ""}` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="database-mobile-list" aria-label="Database records">
            {rows.map((p) => <button type="button" className="db-record" key={p.code} onClick={() => openRecord(p)}>
              <span className="db-record-head"><span><strong>{p.label}</strong><span className="hash">{p.code}</span></span><Icon name="arrowRight" /></span>
              <span className="db-record-value">{p.base === null ? "No base value" : `${num(p.base)} ${p.unit}`}</span>
              <span className="db-record-detail">{p.applies_to.length ? p.applies_to.map((c) => POWERTRAIN_SHORT[c]).join(", ") : "Applies to all"}{p.low !== null && p.high !== null && p.low !== p.high ? ` · Range ${num(p.low)}–${num(p.high)}` : ""}</span>
              <span className="db-record-quality">{p.status === "sourced" ? <QualityBadges quality={p.quality} /> : <ParamStatusBadge status={p.status} />}</span>
              <span className="db-record-source">{p.source ? `${p.source.publisher ?? p.source.title}${p.source.edition ? ` · ${p.source.edition}` : ""}` : "No source attached"}</span>
            </button>)}
          </div>
          </>
        )}
      </Panel>
      </>
      )}
    </Page>
  );
}
