import { useMemo, useState } from "react";
import { Page } from "../components/AppShell";
import { Icon } from "../components/Icon";
import { Banner, Empty, ErrorState, Loading, ParamStatusBadge, QualityBadges } from "../components/ui";
import { useCatalog } from "../context/CatalogContext";
import { useInspector } from "../context/InspectorContext";
import { num } from "../lib/format";
import { POWERTRAIN_SHORT } from "../lib/labels";
import { labelsFor, type QualityLabel } from "../lib/quality";

const FILTERS: ("ALL" | QualityLabel | "SOURCE_REQUIRED")[] = ["ALL", "VERIFIED", "PEER_REVIEWED", "INDUSTRY", "PROXY", "ESTIMATED", "SOURCE_REQUIRED"];

/** Catalogue of seed parameters. Full process/factor records arrive with Track 1's endpoints. */
export function Database() {
  const cat = useCatalog();
  const { inspect } = useInspector();
  const [q, setQ] = useState("");
  const [f, setF] = useState<(typeof FILTERS)[number]>("ALL");
  const rows = useMemo(() => {
    const all = cat.data?.parameters ?? [];
    const needle = q.toLowerCase();
    return all.filter((p) => {
      if (needle && !`${p.label} ${p.code} ${p.source?.title ?? ""} ${p.source?.publisher ?? ""}`.toLowerCase().includes(needle)) return false;
      if (f === "ALL") return true;
      if (f === "SOURCE_REQUIRED") return p.status === "source_required";
      return p.quality ? labelsFor(p.quality).includes(f) : false;
    });
  }, [cat.data, q, f]);

  return (
    <Page title="Lifecycle database" lede="Curated India-specific inputs with sources, licences and quality fields." crumbs={[{ to: "/app", label: "Overview" }, { label: "Database" }]}>
      <Banner tone="info" title="Seed parameters (draft).">
        Showing the parameters behind the Nexon comparison. Process and factor records, version history and licence audit
        arrive with the database endpoints (Track 1). Nothing here is VERIFIED until two members have read it from the
        primary source.
      </Banner>
      <div className="row">
        <div className="input-unit" style={{ flex: "1 1 320px" }}>
          <input className="input" type="search" placeholder="Search parameters, sources…" aria-label="Search the database" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 36 }} />
          <Icon name="search" style={{ position: "absolute", left: 12, top: 11, width: 16, height: 16, color: "var(--text-3)" }} />
        </div>
        <div className="chip-list" role="radiogroup" aria-label="Quality filter">
          {FILTERS.map((x) => (
            <button key={x} role="radio" aria-checked={f === x} className="tab" style={{ border: "1px solid var(--line)", padding: "7px 12px", fontSize: "var(--fs-xs)" }} onClick={() => setF(x)}>
              {x === "ALL" ? "All" : x.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>
      {cat.error ? (
        <ErrorState error={cat.error} onRetry={cat.reload} />
      ) : !cat.data ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty icon="search" title="No matching records">
          Try another search or filter.
        </Empty>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Parameter</th>
                <th scope="col">Applies to</th>
                <th scope="col" className="r">Base</th>
                <th scope="col" className="r">Range</th>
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
                  <td className="muted">{p.applies_to.length ? p.applies_to.map((c) => POWERTRAIN_SHORT[c]).join(", ") : "All"}</td>
                  <td className="r">{p.base === null ? "—" : `${num(p.base)} ${p.unit}`}</td>
                  <td className="r muted">{p.low !== null && p.high !== null && p.low !== p.high ? `${num(p.low)}–${num(p.high)}` : "—"}</td>
                  <td>{p.status === "sourced" ? <QualityBadges quality={p.quality} /> : <ParamStatusBadge status={p.status} />}</td>
                  <td className="muted">{p.source ? `${p.source.publisher ?? p.source.title}${p.source.edition ? ` · ${p.source.edition}` : ""}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  );
}
