import type { Pair } from "../api/types";

const LABEL: Record<Pair["status"], string> = {
  planned_mvp: "Planned MVP",
  stretch_goal: "Stretch goal",
  data_pending: "Framework ready, data pending",
};

/** Colour is never the only carrier of meaning: the badge always carries its word. */
export function TierBadge({ status }: { status: Pair["status"] }) {
  return <span className={`badge badge-${status}`}>{LABEL[status]}</span>;
}
