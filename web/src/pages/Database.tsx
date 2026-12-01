import { useMemo, useState } from "react";
import { Page } from "../components/AppShell";
import { Icon } from "../components/Icon";
import { Banner, Empty, ErrorState, Loading, Panel, ParamStatusBadge, QualityBadges, Tabs } from "../components/ui";
import { useCatalog } from "../context/CatalogContext";
import { useInspector } from "../context/InspectorContext";
import { num } from "../lib/format";
import { POWERTRAIN_SHORT } from "../lib/labels";
import { labelsFor } from "../lib/quality";

const FILTERS = ["ALL", "VERIFIED", "PEER_REVIEWED", "INDUSTRY", "PROXY", "ESTIMATED", "SOURCE_REQUIRED"] as const;
type Filter = (typeof FILTERS)[number];

/** Catalogue of seed parameters. Process and factor records arrive with Track 1's endpoints. */
export function Database() {
  const cat = useCatalog();
  const { inspect } = useInspector();
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("ALL");
  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return (cat.data?.parameters ?? []).filter((p) => {
      if (needle && !`${p.label} ${p.code} ${p.source?.title ?? ""} ${p.source?.publisher ?? ""}`.toLowerCase().includes(needle)) return false;
      if (f === "ALL") return true;
      if (f === "SOURCE_REQUIRED") return p.status === "source_required";
      return p.quality ? labelsFor(p.quality).includes(f) : false;
    });
  }, [cat.data, q, f]);

  return (
    <Page title="Lifecycle database" crumbs={[{ to: "/app", label: "Simulation" }, { label: "Database" }]}>
      <Banner tone="info" title="Seed parameters, draft.">
        The inputs behind the Nexon comparison. Process and factor records, version history and the licence audit arrive with
        the database endpoints (Track 1). Nothing here is VERIFIED until two members have read it from the primary source.
      </Banner>
      <Panel
        title={`${rows.length} record${rows.length === 1 ? "" : "s"}`}
        sub="Click a row to open it in the Source Inspector."
        actions={
          <div className="filters">
            <div className="search-wrap" style={{ width: 260 }}>
              <Icon name="search" />
              <input className="input input-search" type="search" placeholder="Search parameters and sources" aria-label="Search the database" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Tabs segmented label="Quality filter" value={f} onChange={setF} items={FILTERS.map((x) => ({ value: x, label: x === "ALL" ? "All" : x.replace("_", " ") }))} />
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
          <div className="table-wrap">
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
                  <tr key={p.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "parameter", parameter: p })} onKeyDown={(e) => e.key === "Enter" && inspect({ kind: "parameter", parameter: p })}>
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
        )}
      </Panel>
    </Page>
  );
}
