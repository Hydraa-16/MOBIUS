import { useInspector } from "../../context/InspectorContext";
import { shortHash } from "../../lib/format";
import type { RunBundle } from "./useRunBundle";

/** Reproducibility strip: run status, ID and snapshot hash; opens the run in the inspector. */
export function RunStrip({ b }: { b: RunBundle }) {
  const { inspect } = useInspector();
  return (
    <div className="row" style={{ gap: "var(--sp-2) var(--sp-5)" }}>
      {b.results.map((r) => (
        <button
          key={r.run_id}
          className="btn btn-ghost btn-sm run-chip"
          onClick={() => inspect({ kind: "run", run: r, variantName: b.names[r.variant_id] })}
          title="Reproducibility: run, snapshot hash, versions"
        >
          <span className="badge badge-verified badge-plain" style={{ height: 18 }}>
            SUCCEEDED
          </span>
          {b.names[r.variant_id]} · <span className="hash">{r.run_id}</span> · <span className="hash">sha256 {shortHash(r.snapshot_hash)}</span>
        </button>
      ))}
      <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
        Engine: {b.results[0].engine}
      </span>
    </div>
  );
}
