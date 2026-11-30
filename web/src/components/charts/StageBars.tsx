import { STAGES } from "../../api/types";
import { useInspector } from "../../context/InspectorContext";
import { compact, mass, signed } from "../../lib/format";
import { STAGE_LABEL } from "../../lib/labels";
import { ChartFrame, hbar, linear, signedDomain, useTooltip } from "./common";
import { StageTable, type SeriesRun } from "./StackedStages";

/** Petrol vs EV per stage, grouped. Credits row sits below zero. Colour = vehicle identity. */
export function StageBars({ series, colors }: { series: SeriesRun[]; colors: string[] }) {
  const { inspect } = useInspector();
  const tt = useTooltip();
  const rows = [...STAGES, "credits"] as const;
  const W = 760;
  const left = 156;
  const right = 24;
  const barH = 10;
  const inner = 2;
  const bandH = series.length * barH + (series.length - 1) * inner + 14;
  const top = 4;
  const axisH = 24;
  const H = top + rows.length * bandH + axisH;
  const vals = series.flatMap((s) => [...s.run.stages.map((x) => x.kg_co2e), s.run.eol_credit_kg_co2e]);
  const dom = signedDomain(Math.min(0, ...vals), Math.max(...vals));
  const x = linear(dom.d0, dom.d1, left, W - right);
  const shownTicks = dom.ticks;

  return (
    <ChartFrame
      title="Stage by stage"
      subtitle="kg CO2e per vehicle. Credits are reported separately and never netted."
      legend={series.map((s, i) => ({ label: s.name, color: colors[i] }))}
      illustrative={series.some((s) => s.run.illustrative)}
      table={<StageTable series={series} />}
    >
      <div ref={tt.ref} style={{ position: "relative" }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Emissions per lifecycle stage for each vehicle">
          {shownTicks.map((t) => (
            <g key={t} className="tick">
              <line x1={x(t)} x2={x(t)} y1={top} y2={H - axisH} stroke={t === 0 ? "var(--axis)" : "var(--grid)"} />
              <text x={x(t)} y={H - 6} textAnchor="middle">
                {compact(t)}
              </text>
            </g>
          ))}
          {rows.map((row, ri) => {
            const y0 = top + ri * bandH + 7;
            const label = row === "credits" ? "EoL credits (separate)" : STAGE_LABEL[row];
            const diff =
              series.length === 2
                ? (row === "credits"
                    ? series[1].run.eol_credit_kg_co2e - series[0].run.eol_credit_kg_co2e
                    : series[1].run.stages.find((s) => s.stage === row)!.kg_co2e -
                      series[0].run.stages.find((s) => s.stage === row)!.kg_co2e)
                : null;
            return (
              <g key={row}>
                <text x={0} y={y0 + (series.length * (barH + inner)) / 2 + 3} className={row === "credits" ? "" : "label-strong"}>
                  {label}
                </text>
                {series.map((s, si) => {
                  const st = row === "credits" ? null : s.run.stages.find((x) => x.stage === row)!;
                  const v = st ? st.kg_co2e : s.run.eol_credit_kg_co2e;
                  const y = y0 + si * (barH + inner);
                  const rowsT: [string, string][] = series.map((o) => [
                    o.name,
                    mass(row === "credits" ? o.run.eol_credit_kg_co2e : o.run.stages.find((x) => x.stage === row)!.kg_co2e),
                  ]);
                  if (diff !== null) rowsT.push(["Difference", signed(diff)]);
                  return (
                    <g key={s.run.run_id}>
                      <path className="mark" d={hbar(x(0), x(v), y, barH)} fill={colors[si]} opacity={row === "credits" ? 0.6 : 1} />
                      <rect
                        className="hit"
                        x={Math.min(x(0), x(v)) - 2}
                        y={y - 1}
                        width={Math.max(Math.abs(x(v) - x(0)), 8) + 4}
                        height={barH + 2}
                        tabIndex={0}
                        aria-label={`${label}, ${s.name}: ${mass(v)}`}
                        onMouseMove={(e) => tt.show(e, label, rowsT)}
                        onMouseLeave={tt.hide}
                        onFocus={(e) => tt.showAt(e.currentTarget, label, rowsT)}
                        onBlur={tt.hide}
                        onClick={() => st && inspect({ kind: "stage", stage: st, run: s.run, variantName: s.name })}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
        {tt.node}
      </div>
    </ChartFrame>
  );
}
