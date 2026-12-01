import { Link } from "react-router-dom";
import { Page } from "../components/AppShell";
import { Empty, Panel } from "../components/ui";

export function NotFound() {
  return (
    <Page title="Page not found">
      <Panel>
        <Empty
          icon="search"
          title="Nothing lives at this address"
          action={
            <Link className="btn btn-primary btn-sm" to="/app">
              Go to the simulation
            </Link>
          }
        />
      </Panel>
    </Page>
  );
}
