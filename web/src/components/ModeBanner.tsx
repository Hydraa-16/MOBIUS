import type { Mode } from "../api/types";

/** LIVE | CACHED banner. CACHED replays stored verified runs; it is never a calculation path. */
export function ModeBanner({ mode }: { mode: Mode }) {
  const cached = mode === "cached";
  return (
    <div role="status" className={`mode-banner ${cached ? "cached" : "live"}`}>
      <strong>{cached ? "CACHED" : "LIVE"}</strong>
      <span>
        {cached
          ? "Showing stored, verified run snapshots. No new calculation is running."
          : "Results calculated on the engine for the pinned dataset version."}
      </span>
    </div>
  );
}
