import { Page } from "../components/AppShell";
import { Empty, Panel } from "../components/ui";

export function Reports() {
  return (
    <Page title="Reports" crumbs={[{ to: "/app", label: "Simulation" }, { label: "Reports" }]}>
      <Panel>
        <Empty icon="reports" title="Exportable evidence reports are planned">
          Priority 8 in the build order. A report carries its sources, dataset version, run snapshot hashes and assumptions, and
          prints on white from the cockpit today.
        </Empty>
      </Panel>
    </Page>
  );
}
