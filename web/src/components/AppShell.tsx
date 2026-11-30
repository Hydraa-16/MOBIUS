import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useData } from "../context/DataContext";
import { ErrorBoundary } from "./ErrorBoundary";
import { Icon, type IconName } from "./Icon";
import { SourceInspector } from "./SourceInspector";
import { Loading, ModeBanner, ModePill } from "./ui";

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: "/app", label: "Simulation cockpit", icon: "assess", end: true },
  { to: "/app/database", label: "Database", icon: "database" },
  { to: "/app/methodology", label: "Methodology", icon: "methodology" },
  { to: "/app/reports", label: "Reports (planned)", icon: "reports" },
  { to: "/app/curate", label: "Curator review", icon: "curator" },
];

export function AppShell() {
  const { mode, reason } = useData();
  const { pathname } = useLocation();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="glass rail">
        <Link className="mark" to="/" aria-label="MOBIUS home">
          <img src="/brand/mark-192.png" alt="" />
        </Link>
        <nav aria-label="Application">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="rail-link" aria-label={n.label}>
              <Icon name={n.icon} />
              <span className="tip" aria-hidden="true">
                {n.label}
              </span>
            </NavLink>
          ))}
        </nav>
        <div className="rail-foot">
          {import.meta.env.DEV && (
            <NavLink to="/app/dev" className="rail-link" aria-label="Component gallery (dev)">
              <Icon name="overview" />
              <span className="tip" aria-hidden="true">
                Component gallery
              </span>
            </NavLink>
          )}
        </div>
      </aside>
      <div className="main">
        {mode ? (
          <ErrorBoundary resetKey={pathname}>
            <Suspense fallback={<Loading />}>
              <Outlet context={{ mode, reason }} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <div className="glass" style={{ marginTop: 12 }}>
            <Loading label="Connecting to MOBIUS" />
          </div>
        )}
      </div>
      <SourceInspector />
    </div>
  );
}

/** Path whose heading last received focus; starts at the landing path so first load keeps focus at the top. */
let focusedPath = typeof window === "undefined" ? "" : window.location.pathname;

/** Glass top bar: title (h1), optional centre content, and actions that end with the mode pill. */
export function TopBar({
  title,
  crumbs,
  center,
  actions,
}: {
  title: string;
  crumbs?: { to?: string; label: string }[];
  center?: ReactNode;
  actions?: ReactNode;
}) {
  const { mode } = useData();
  const h1 = useRef<HTMLHeadingElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${title} · MOBIUS`;
  }, [title]);
  // After in-app navigation, move focus to the new heading so screen readers announce it. Not on
  // first load: there the skip link must stay the first Tab stop. (StrictMode-safe: compares paths.)
  useEffect(() => {
    if (pathname === focusedPath) return;
    focusedPath = pathname;
    const a = document.activeElement;
    if (a && a !== document.body && ["INPUT", "SELECT", "TEXTAREA"].includes(a.tagName)) return;
    h1.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <header className="glass topbar">
      <div className="title">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.label}>
                {c.to ? <Link to={c.to}>{c.label}</Link> : c.label}
                {i < crumbs.length - 1 && " /"}
              </span>
            ))}
          </nav>
        )}
        <h1 ref={h1} tabIndex={-1}>
          {title}
        </h1>
      </div>
      {center && <div className="center">{center}</div>}
      <div className="end">
        {actions}
        {mode && <ModePill mode={mode} />}
      </div>
    </header>
  );
}

/** Standard page: top bar, then the mode explanation where it changes meaning, then content. */
export function Page({
  title,
  crumbs,
  actions,
  center,
  children,
}: {
  title: string;
  crumbs?: { to?: string; label: string }[];
  actions?: ReactNode;
  center?: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
}) {
  const { mode, reason } = useData();
  return (
    <>
      <TopBar title={title} crumbs={crumbs} actions={actions} center={center} />
      <main className="page page-pad" id="main">
        {mode && mode !== "live" && (
          <div className="glass" style={{ overflow: "hidden", borderRadius: "var(--r-md)" }}>
            <ModeBanner mode={mode} reason={reason} />
          </div>
        )}
        {children}
      </main>
    </>
  );
}
