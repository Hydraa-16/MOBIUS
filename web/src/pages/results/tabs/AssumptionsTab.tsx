import { QualityBadges } from "../../../components/ui";
import { useCatalog } from "../../../context/CatalogContext";
import { useInspector } from "../../../context/InspectorContext";
import { num } from "../../../lib/format";
import { GRID_LABEL } from "../../../lib/labels";
import type { RunBundle } from "../useRunBundle";

export function AssumptionsTab({ b }: { b: RunBundle }) {
  const { data } = useCatalog();
  const { inspect } = useInspector();
  const s = b.results[0].scenario;
  const pts = new Set(b.variants.map((v) => v.powertrain_code));
  const params = (data?.parameters ?? []).filter((p) => p.applies_to.length === 0 || p.applies_to.some((c) => pts.has(c)));
  return (
    <>
      <section className="card stack">
        <h3>Scenario</h3>
        <dl className="kv" style={{ gridTemplateColumns: "200px 1fr" }}>
          <dt>Grid over life</dt>
          <dd>{GRID_LABEL[s.grid_scenario]}</dd>
          <dt>Fuel blend</dt>
          <dd>{s.blend}</dd>
          <dt>Full chain</dt>
          <dd>{s.full_chain ? "On (both)" : "Off: combustion CO2 on both sides"}</dd>
          <dt>Battery replacement</dt>
          <dd>{s.battery_replacement ? "One, mid-life" : "None"}</dd>
          <dt>Occupancy</dt>
          <dd>{s.occupancy}</dd>
          <dt>Years</dt>
          <dd>{s.years}</dd>
          <dt>End-of-life method</dt>
          <dd>Cut-off; credits reported separately</dd>
        </dl>
      </section>
      <section className="card stack">
        <h3>Parameters used</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Parameter</th>
                <th scope="col" className="r">Value</th>
                <th scope="col">Basis</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {params.map((p) => {
                const v = p.code === "lifetime_km" ? s.lifetime_km : (s.overrides[p.code] ?? p.base);
                const ua = s.user_assumptions.includes(p.code);
                return (
                  <tr key={p.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "parameter", parameter: p, value: v ?? undefined, userAssumption: ua })}>
                    <th scope="row">{p.label}</th>
                    <td className="r">{v === null || v === undefined ? "—" : `${num(v)} ${p.unit}`}</td>
                    <td>
                      <QualityBadges quality={p.quality} userAssumption={ua} />
                    </td>
                    <td className="muted">{p.source ? `${p.source.publisher ?? ""} ${p.source.edition ?? ""}`.trim() : "—"}</td>
                  </tr>
                );
              })}
              {s.user_assumptions
                .filter((c) => !params.some((p) => p.code === c))
                .map((c) => (
                  <tr key={c}>
                    <th scope="row">{c.replace(/_/g, " ")}</th>
                    <td className="r">{num(s.overrides[c])}</td>
                    <td>
                      <QualityBadges quality={null} userAssumption />
                    </td>
                    <td className="muted">—</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
