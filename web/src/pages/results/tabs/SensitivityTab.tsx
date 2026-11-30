import { Breakeven } from "../../../components/charts/Breakeven";
import { Tornado } from "../../../components/charts/Tornado";
import { Empty } from "../../../components/ui";
import type { RunBundle } from "../useRunBundle";

export function SensitivityTab({ b }: { b: RunBundle }) {
  if (!b.comparison || !b.tornado)
    return (
      <Empty icon="bars" title="Sensitivity needs a petrol and an EV run">
        Run the Nexon petrol and Nexon.ev together to see what moves the difference and where the curves cross.
      </Empty>
    );
  return (
    <>
      <Tornado data={b.tornado} />
      <Breakeven data={b.comparison} names={b.names} colors={b.colors} lifetimeKm={b.results[0].lifetime_km} />
      <p className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
        One-at-a-time ranges only. A parameter is varied only if it has a sourced range; others stay at base. Monte Carlo
        is a should-have (Phase 4) and is not shown.
      </p>
    </>
  );
}
