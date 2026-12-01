import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { applyTheme, readTheme, type Theme } from "../lib/theme";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useData } from "../context/DataContext";
import { ErrorBoundary } from "./ErrorBoundary";
import { Icon, type IconName } from "./Icon";
import { SourceInspector } from "./SourceInspector";
import { Loading, ModeBanner, ModePill } from "./ui";

const NAV_COLLAPSED_KEY = "mobius.navCollapsed";

function readNavCollapsed(): boolean {
  try {
    const saved = window.localStorage.getItem(NAV_COLLAPSED_KEY);
    if (saved === "true") return true;
    if (saved === "false") return false;
  } catch {
    /* storage unavailable */
  }
  return window.innerWidth <= 1360;
}

const NAV: { to: string; label: string; icon: IconName; end?: boolean; meta?: string }[] = [
  { to: "/app", label: "Simulation", icon: "assess", end: true },
  { to: "/app/database", label: "Database", icon: "database" },
  { to: "/app/methodology", label: "Methodology", icon: "methodology" },
  { to: "/app/reports", label: "Reports", icon: "reports", meta: "Planned" },
  { to: "/app/curate", label: "Curator review", icon: "curator", meta: "T5" },
];

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const next = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      className="nav-link"
      style={{ background: "transparent", cursor: "pointer", width: "100%" }}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
      aria-label={`Switch to ${next} theme`}
    >
      <Icon name={theme === "light" ? "moon" : "sun"} />
      <span>{theme === "light" ? "Dark theme" : "Light theme"}</span>
    </button>
  );
}

export function AppShell() {
  const { mode, reason } = useData();
  const { pathname } = useLocation();
  const [navCollapsed, setNavCollapsed] = useState(readNavCollapsed);

  const toggleNav = () => {
    setNavCollapsed((collapsed) => {
      const next = !collapsed;
      try {
        window.localStorage.setItem(NAV_COLLAPSED_KEY, String(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  return (
    <div className={`shell${navCollapsed ? " is-nav-collapsed" : ""}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="glass nav">
        <div className="nav-head">
          <Link className="wordmark" to="/" aria-label="MOBIUS home">
            <img src="/brand/mark-64.png" alt="" width={30} height={30} />
            <span>MOBIUS</span>
          </Link>
          <button
            type="button"
            className="nav-collapse"
            onClick={toggleNav}
            aria-label={`${navCollapsed ? "Expand" : "Collapse"} sidebar`}
            aria-expanded={!navCollapsed}
            title={`${navCollapsed ? "Expand" : "Collapse"} sidebar`}
          >
            <Icon name={navCollapsed ? "arrowRight" : "arrowLeft"} />
          </button>
        </div>
        <nav aria-label="Application">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="nav-link" aria-label={n.label} title={n.label}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.meta && <span className="meta">{n.meta}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="nav-foot">
          {import.meta.env.DEV && (
            <NavLink to="/app/dev" className="nav-link" aria-label="Component gallery (dev)" title="Component gallery">
              <Icon name="overview" />
              <span>Gallery</span>
            </NavLink>
          )}
          <ThemeToggle />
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
