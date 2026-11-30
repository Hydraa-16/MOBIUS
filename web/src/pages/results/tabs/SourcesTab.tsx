import { useState } from "react";
import type { QualityFields } from "../../../api/types";
import { Tabs } from "../../../components/ui";
import { useInspector } from "../../../context/InspectorContext";
import { pct } from "../../../lib/format";
import { FIELD_LABEL, VALUE_LABEL } from "../../../lib/quality";
import type { RunBundle } from "../useRunBundle";

export function SourcesTab({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  const fields = Object.keys(FIELD_LABEL) as (keyof QualityFields)[];
  const [which, setWhich] = useState(b.results[0].run_id);
  const r = b.results.find((x) => x.run_id === which) ?? b.results[0];
  const sources = r.inputs.filter((i) => i.source);
  return (
    <>
      {b.results.length > 1 && (
        <Tabs segmented label="Vehicle" value={which} onChange={setWhich} items={b.results.map((x) => ({ value: x.run_id, label: b.names[x.variant_id] }))} />
      )}
      <section className="card stack">
        <h3>Sources behind this result</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Input</th>
                <th scope="col">Source</th>
                <th scope="col">Locator</th>
                <th scope="col" className="r">Share</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((i) => (
                <tr key={i.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "input", input: i, run: r })}>
                  <th scope="row">{i.label}</th>
                  <td>
                    {i.source!.publisher ?? i.source!.title} {i.source!.edition && <span className="subtle">· {i.source!.edition}</span>}
                  </td>
                  <td className="muted">{i.source!.locator}</td>
                  <td className="r">{pct(i.share_of_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
          {pct(r.inputs.filter((i) => !i.source).reduce((s, i) => s + i.share_of_total, 0), 0)} of the total rests on inputs with
          no source on record yet.
        </p>
      </section>
      <section className="card stack">
        <h3>Quality shares by field (V11)</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">Shares (each field sums to 100%)</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((f) => (
                <tr key={f}>
                  <th scope="row">{FIELD_LABEL[f]}</th>
                  <td>
                    {Object.entries(r.quality_shares.by_field[f])
                      .sort((a, z) => z[1] - a[1])
                      .map(([k, v]) => `${VALUE_LABEL[k] ?? k} ${pct(v, 0)}`)
                      .join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
