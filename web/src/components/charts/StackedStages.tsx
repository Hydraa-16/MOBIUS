import { STAGES, type RunResult, type Stage } from "../../api/types";
import { useInspector } from "../../context/InspectorContext";
import { compact, mass, pct, tonnes } from "../../lib/format";
import { STAGE_LABEL } from "../../lib/labels";
import { ChartFrame, fits, hbar, linear, signedDomain, useTooltip } from "./common";

export interface SeriesRun {
  run: RunResult;
  name: string;
}

const CREDIT = "var(--text-3)";
export const stageColor = (s: Stage) => `var(--stage-${s})`;

/**
 * 7-stage stacked bar per vehicle on one shared axis. End-of-life credits are drawn below zero
 * as their own segment and are never netted into the total (methodology §2.1).
 */
export function StackedStages({ series }: { series: SeriesRun[] }) {
  const { inspect } = useInspector();
  const tt = useTooltip();
  const W = 760;
  const left = 132;
  const right = 72;
  const rowH = 28;
  const gapY = 30;
  const top = 8;
  const axisH = 26;
  const H = top + series.length * rowH + (series.length - 1) * gapY + axisH;
  const minV = Math.min(0, ...series.map((s) => s.run.eol_credit_kg_co2e));
  const maxV = Math.max(...series.map((s) => s.run.total_kg_co2e));
  const dom = signedDomain(minV, maxV);
  const x = linear(dom.d0, dom.d1, left, W - right);
  const shownTicks = dom.ticks;
  const illustrative = series.some((s) => s.run.illustrative);

  return (
    <ChartFrame
      title="Lifecycle emissions by stage"
      subtitle={`kg CO2e per vehicle over ${compact(series[0].run.lifetime_km)} km · GWP100 (IPCC AR6) · EoL credits reported separately, below zero`}
      legend={[
        ...STAGES.map((s) => ({ label: STAGE_LABEL[s], color: stageColor(s) })),
        { label: "EoL credits (not netted)", color: CREDIT },
      ]}
      illustrative={illustrative}
      table={<StageTable series={series} />}
    >
      <div ref={tt.ref} style={{ position: "relative" }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Stacked stage contributions per vehicle">
          {shownTicks.map((t) => (
            <g key={t} className="tick">
              <line x1={x(t)} x2={x(t)} y1={top - 4} y2={H - axisH} stroke={t === 0 ? "var(--axis)" : "var(--grid)"} />
              <text x={x(t)} y={H - 8} textAnchor="middle">
                {compact(t)}
              </text>
            </g>
          ))}
          {series.map((s, i) => {
            const y = top + i * (rowH + gapY);
            let acc = 0;
            return (
              <g key={s.run.run_id}>
                <text x={0} y={y + rowH / 2 + 4} className="label-strong">
                  {s.name}
                </text>
                {s.run.stages.map((st, j) => {
                  const x0 = x(acc) + (j === 0 ? 0 : 1);
                  acc += st.kg_co2e;
                  const isLast = j === s.run.stages.length - 1;
                  const x1 = x(acc) - (isLast ? 0 : 1);
                  const w = x1 - x0;
                  const share = st.kg_co2e / s.run.total_kg_co2e;
                  const label = pct(share, 0);
                  const rows: [string, string][] = [
                    [s.name, mass(st.kg_co2e)],
                    ["Share of total", pct(share)],
                  ];
                  return (
                    <g key={st.stage}>
                      <path
                        className="mark"
                        d={isLast ? hbar(x0, x1, y, rowH) : `M${x0},${y}h${Math.max(0, w)}v${rowH}h${-Math.max(0, w)}Z`}
                        fill={stageColor(st.stage)}
                      />
                      {fits(label, w) && (
                        <text x={x0 + 6} y={y + rowH / 2 + 4} style={{ fill: "#0b0b0b", fontWeight: 650 }} pointerEvents="none">
                          {label}
                        </text>
                      )}
                      <rect
                        className="hit"
                        x={x0}
                        y={y - 2}
                        width={Math.max(w, 6)}
                        height={rowH + 4}
                        tabIndex={0}
                        role="button"
                        aria-label={`${s.name}, ${STAGE_LABEL[st.stage]}: ${mass(st.kg_co2e)}, ${pct(share)} of total`}
                        onMouseMove={(e) => tt.show(e, STAGE_LABEL[st.stage], rows)}
                        onMouseLeave={tt.hide}
                        onFocus={(e) => tt.showAt(e.currentTarget, STAGE_LABEL[st.stage], rows)}
                        onBlur={tt.hide}
                        onClick={() => inspect({ kind: "stage", stage: st, run: s.run, variantName: s.name })}
                        onKeyDown={(e) =>
                          (e.key === "Enter" || e.key === " ") &&
                          inspect({ kind: "stage", stage: st, run: s.run, variantName: s.name })
                        }
                      />
                    </g>
                  );
                })}
                {s.run.eol_credit_kg_co2e < 0 && (
                  <g>
                    <path d={hbar(x(0) - 1, x(s.run.eol_credit_kg_co2e), y + rowH / 4, rowH / 2)} fill={CREDIT} opacity={0.7} />
                    <rect
                      className="hit"
                      x={x(s.run.eol_credit_kg_co2e)}
                      y={y}
                      width={x(0) - x(s.run.eol_credit_kg_co2e)}
                      height={rowH}
                      tabIndex={0}
                      aria-label={`${s.name}, end-of-life credits ${mass(s.run.eol_credit_kg_co2e)}, reported separately`}
                      onMouseMove={(e) =>
                        tt.show(e, "End-of-life credits", [
                          [s.name, mass(s.run.eol_credit_kg_co2e)],
                          ["In total?", "No, reported separately"],
                        ])
                      }
                      onMouseLeave={tt.hide}
                    />
                  </g>
                )}
                <text x={x(s.run.total_kg_co2e) + 8} y={y + rowH / 2 + 4} className="label-strong num">
                  {tonnes(s.run.total_kg_co2e)} t
                </text>
              </g>
            );
          })}
        </svg>
        {tt.node}
      </div>
    </ChartFrame>
  );
}

export function StageTable({ series }: { series: SeriesRun[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Stage</th>
            {series.map((s) => (
              <th key={s.run.run_id} scope="col" className="r">
                {s.name} (kg CO2e)
              </th>
            ))}
            {series.length === 2 && (
              <th scope="col" className="r">
                Difference
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {STAGES.map((st) => {
            const vals = series.map((s) => s.run.stages.find((x) => x.stage === st)?.kg_co2e ?? 0);
            return (
              <tr key={st}>
                <th scope="row">{STAGE_LABEL[st]}</th>
                {vals.map((v, i) => (
                  <td key={i} className="r">
                    {Math.round(v).toLocaleString("en-GB")}
                  </td>
                ))}
                {vals.length === 2 && <td className="r">{Math.round(vals[1] - vals[0]).toLocaleString("en-GB")}</td>}
              </tr>
            );
          })}
          <tr>
            <th scope="row">
              <strong>Total</strong>
            </th>
            {series.map((s) => (
              <td key={s.run.run_id} className="r">
                <strong>{Math.round(s.run.total_kg_co2e).toLocaleString("en-GB")}</strong>
              </td>
            ))}
            {series.length === 2 && (
              <td className="r">
                <strong>
                  {Math.round(series[1].run.total_kg_co2e - series[0].run.total_kg_co2e).toLocaleString("en-GB")}
                </strong>
              </td>
            )}
          </tr>
          <tr>
            <th scope="row" className="muted">
              EoL credits (separate, not in total)
            </th>
            {series.map((s) => (
              <td key={s.run.run_id} className="r muted">
                {Math.round(s.run.eol_credit_kg_co2e).toLocaleString("en-GB")}
              </td>
            ))}
            {series.length === 2 && <td />}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
