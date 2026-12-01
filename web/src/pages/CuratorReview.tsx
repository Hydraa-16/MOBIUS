// Owner: Track 5. Review queue, two-person verification, version diff and the live
// source-correction demo.
import { Page } from "../components/AppShell";
import { Empty, Panel } from "../components/ui";

export function CuratorReview() {
  return (
    <Page title="Curator review" crumbs={[{ to: "/app", label: "Simulation" }, { label: "Curator" }]}>
      <Panel>
        <Empty icon="curator" title="Review queue">
          Draft records awaiting two-person review, version diffs and the source-correction workflow appear here (Track 5).
        </Empty>
      </Panel>
    </Page>
  );
}
