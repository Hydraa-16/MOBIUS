import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { applyTheme, readTheme, type Theme } from "../lib/theme";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAssessment } from "../context/AssessmentContext";
import { useCatalog } from "../context/CatalogContext";
import { useData } from "../context/DataContext";
import { displayName } from "../lib/names";
import { ErrorBoundary } from "./ErrorBoundary";
import { Icon, type IconName } from "./Icon";
import { SourceInspector } from "./SourceInspector";
import { Loading, ModeNote, ModePill, Wordmark } from "./ui";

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

type NavItem = { to: string; label: string; icon: IconName; end?: boolean; meta?: string };
const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { to: "/app", label: "Simulation", icon: "assess", end: true },
      { to: "/app/database", label: "Database", icon: "database" },
      { to: "/app/methodology", label: "Methodology", icon: "methodology" },
    ],
  },
  {
    label: "In progress",
    items: [
      { to: "/app/reports", label: "Reports", icon: "reports", meta: "Planned" },
      { to: "/app/curate", label: "Data review", icon: "curator", meta: "Draft" },
    ],
  },
];

/** The scenario in progress, always one glance away from any page. */
function ScenarioCard() {
  const { state, stale } = useAssessment();
  const { data } = useCatalog();
  const chosen = data?.variants.filter((v) => state.variantIds.includes(v.id)) ?? [];
  const status = !chosen.length
    ? { tone: "idle", text: "No vehicles chosen" }
    : stale
      ? { tone: "stale", text: "Inputs changed · re-run" }
      : state.runIds.length
        ? { tone: "good", text: `${state.runIds.length} run${state.runIds.length === 1 ? "" : "s"} up to date` }
        : { tone: "idle", text: "Not run yet" };
  const to = chosen.length && state.runIds.length ? "/app?step=results" : "/app";
  return (
    <Link to={to} className="scenario-card" data-tone={status.tone}>
      <span className="scenario-card-label">Current scenario</span>
      <strong>{chosen.length ? chosen.map((v) => displayName(v)).join(" vs ") : "Start a comparison"}</strong>
      <span className="scenario-card-status">
        <i aria-hidden="true" />
        {status.text}
      </span>
    </Link>
  );
}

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
          <Wordmark />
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
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className="nav-group">
              <span className="nav-group-label">{g.label}</span>
              {g.items.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className="nav-link" aria-label={n.label} title={n.label}>
                  <Icon name={n.icon} />
                  <span>{n.label}</span>
                  {n.meta && <span className="meta">{n.meta}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="nav-foot">
          <ScenarioCard />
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
              <div key={pathname} className="route-in">
                <Outlet context={{ mode, reason }} />
              </div>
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
  below,
}: {
  title: string;
  crumbs?: { to?: string; label: string }[];
  center?: ReactNode;
  actions?: ReactNode;
  /** A second row inside the same card, such as the simulation's step bar. */
  below?: ReactNode;
}) {
  const { mode } = useData();
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    // Hysteresis: compacting shortens the bar by ~34px and the browser's scroll anchoring moves
    // scrollY by the same amount. A single threshold would flip back and forth (jitter), so the
    // bar tightens past 96px and only opens again near the very top.
    const onScroll = () => {
      const y = window.scrollY;
      setCompact((c) => (c ? y > 8 : y > 96));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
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
    <header className="glass topbar" data-compact={compact} data-has-below={below ? true : undefined}>
      <div className="topbar-row">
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
        <div className="status-capsule">
          {actions}
          {mode && <ModePill mode={mode} />}
        </div>
        {mode && mode !== "live" && <ModeNote mode={mode} />}
      </div>
      </div>
      {below && <div className="topbar-below">{below}</div>}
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
  return (
    <>
      <TopBar title={title} crumbs={crumbs} actions={actions} center={center} />
      <main className="page page-pad" id="main">
        {children}
      </main>
    </>
  );
}
