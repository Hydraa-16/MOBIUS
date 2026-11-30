import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ErrorBoundary } from "./ErrorBoundary";
import { useData } from "../context/DataContext";
import { Icon, type IconName } from "./Icon";
import { SourceInspector } from "./SourceInspector";
import { Loading, Logo, ModeBanner } from "./ui";

const NAV: { to: string; label: string; icon: IconName; meta?: string; end?: boolean }[] = [
  { to: "/app", label: "Overview", icon: "overview", end: true },
  { to: "/app/assess", label: "Assess", icon: "assess" },
  { to: "/app/compare", label: "Compare", icon: "compare" },
  { to: "/app/database", label: "Database", icon: "database" },
  { to: "/app/methodology", label: "Methodology", icon: "methodology" },
  { to: "/app/reports", label: "Reports", icon: "reports", meta: "Planned" },
  { to: "/app/curate", label: "Curator", icon: "curator", meta: "T5" },
];

export function AppShell() {
  const { mode, reason } = useData();
  const { pathname } = useLocation();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Application">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              <Icon name={n.icon} />
              {n.label}
              {n.meta && <span className="nav-meta">{n.meta}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span>Climate change · GWP100 (AR6)</span>
          <span>Cradle-to-grave · 7 stages</span>
        </div>
      </aside>
      <div className="main">
        {mode && <ModeBanner mode={mode} reason={reason} />}
        {mode ? (
          <ErrorBoundary resetKey={pathname}>
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <Loading label="Connecting to MOBIUS" />
        )}
      </div>
      <SourceInspector />
    </div>
  );
}

export function Page({
  title,
  lede,
  crumbs,
  actions,
  children,
}: {
  title: string;
  lede?: ReactNode;
  crumbs?: { to?: string; label: string }[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${title} · MOBIUS`;
  }, [title]);
  // Move focus to the heading on navigation so screen-reader users hear the new page.
  useEffect(() => {
    if (document.activeElement && document.activeElement !== document.body) {
      const tag = document.activeElement.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    }
    h1.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <main className="page" id="main">
      <header className="page-head">
        <div>
          {crumbs && (
            <nav className="crumbs" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (
                <span key={c.label}>
                  {c.to ? <NavLink to={c.to}>{c.label}</NavLink> : c.label}
                  {i < crumbs.length - 1 && " ›"}
                </span>
              ))}
            </nav>
          )}
          <h1 ref={h1} tabIndex={-1}>
            {title}
          </h1>
          {lede && <p className="lede">{lede}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </header>
      {children}
    </main>
  );
}
