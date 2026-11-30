import { StageBars } from "../../../components/charts/StageBars";
import { QualityBadges } from "../../../components/ui";
import { useInspector } from "../../../context/InspectorContext";
import { pct } from "../../../lib/format";
import { STAGE_LABEL } from "../../../lib/labels";
import type { RunBundle } from "../useRunBundle";

export function LifecycleTab({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  return (
    <>
      <StageBars series={b.results.map((r) => ({ run: r, name: b.names[r.variant_id] }))} colors={b.results.map((r) => b.colors[r.variant_id])} />
      {b.results.map((r) => (
        <section key={r.run_id} className="card stack" aria-label={`${b.names[r.variant_id]} inputs`}>
          <h3>{b.names[r.variant_id]} · inputs by stage</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">Input</th>
                  <th scope="col" className="r">kg CO2e</th>
                  <th scope="col" className="r">Share</th>
                  <th scope="col">Quality</th>
                </tr>
              </thead>
              <tbody>
                {r.inputs.map((i) => (
                  <tr key={i.code} className="clickable" tabIndex={0} onClick={() => inspect({ kind: "input", input: i, run: r })} onKeyDown={(e) => e.key === "Enter" && inspect({ kind: "input", input: i, run: r })}>
                    <td className="muted">{STAGE_LABEL[i.stage]}</td>
                    <th scope="row">{i.label}</th>
                    <td className="r">{Math.round(i.value).toLocaleString("en-GB")}</td>
                    <td className="r">{pct(i.share_of_total)}</td>
                    <td>
                      <QualityBadges quality={i.quality} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
