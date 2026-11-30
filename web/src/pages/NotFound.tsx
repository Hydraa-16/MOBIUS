import { Link } from "react-router-dom";
import { Page } from "../components/AppShell";
import { Empty } from "../components/ui";

export function NotFound() {
  return (
    <Page title="Page not found">
      <Empty
        icon="search"
        title="Nothing lives at this address"
        action={
          <Link className="btn btn-primary btn-sm" to="/app">
            Go to overview
          </Link>
        }
      />
    </Page>
  );
}
