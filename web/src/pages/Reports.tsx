import { Page } from "../components/AppShell";
import { Empty } from "../components/ui";

export function Reports() {
  return (
    <Page title="Reports" crumbs={[{ to: "/app", label: "Overview" }, { label: "Reports" }]}>
      <Empty icon="reports" title="Exportable evidence reports are planned">
        Priority 8 in the build order. A report will carry its sources, dataset version, run snapshot hashes and
        assumptions, in the warm ivory theme for print.
      </Empty>
    </Page>
  );
}
