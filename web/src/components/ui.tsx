import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { DataMode, PairStatus, ParameterStatus, QualityFields } from "../api/types";
import { PAIR_STATUS_LABEL } from "../lib/labels";
import { LABEL_MEANING, labelsFor } from "../lib/quality";
import { Icon, type IconName } from "./Icon";

// ------------------------------------------------------------ logo
export function Logo({ to = "/", compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link className="logo" to={to} aria-label="MOBIUS home">
      <img src="/brand/mark-64.png" alt="" width={30} height={30} />
      {!compact && <span className="word">MOBIUS</span>}
    </Link>
  );
}

// ------------------------------------------------------------ badges
/** Quality labels derived from the six fields. Colour never carries meaning alone. */
export function QualityBadges({ quality, userAssumption }: { quality: QualityFields | null; userAssumption?: boolean }) {
  if (userAssumption)
    return (
      <span className="badge-row">
        <span className="badge badge-estimated" title="A value you entered to fill a gap. Exploratory only.">
          USER ASSUMPTION
        </span>
      </span>
    );
  if (!quality)
    return (
      <span className="badge-row">
        <span className="badge badge-source_required">SOURCE REQUIRED</span>
      </span>
    );
  const labels = labelsFor(quality);
  return (
    <span className="badge-row">
      {labels.map((l) => (
        <span key={l} className={`badge badge-${l.toLowerCase()}`} title={LABEL_MEANING[l]}>
          {l.replace("_", " ")}
        </span>
      ))}
      {quality.verification === "unverified" && (
        <span className="badge badge-unverified" title="Not yet read from the primary source by two members">
          UNVERIFIED
        </span>
      )}
    </span>
  );
}

export function ParamStatusBadge({ status }: { status: ParameterStatus }) {
  const label = { sourced: "SOURCED", assumption: "DEFAULT ASSUMPTION", source_required: "SOURCE REQUIRED" }[status];
  return <span className={`badge badge-${status === "sourced" ? "derived" : status}`}>{label}</span>;
}

export function PairBadge({ status }: { status: PairStatus }) {
  return <span className={`badge badge-${status}`}>{PAIR_STATUS_LABEL[status]}</span>;
}

// ------------------------------------------------------------ mode banner
const MODE_COPY: Record<DataMode, { word: string; text: string }> = {
  live: { word: "LIVE", text: "Results calculated on the engine for the pinned dataset version." },
  cached: { word: "CACHED", text: "Showing stored, verified run snapshots. No new calculation is running." },
  illustrative: {
    word: "ILLUSTRATIVE",
    text: "Interface development data. These are not MOBIUS results and must not be quoted.",
  },
};

export function ModeBanner({ mode, reason }: { mode: DataMode; reason?: string | null }) {
  const c = MODE_COPY[mode];
  return (
    <div role="status" className={`mode-banner ${mode}`}>
      <strong>{c.word}</strong>
      <span>{c.text}</span>
      {reason && mode !== "illustrative" && <span className="subtle">({reason})</span>}
    </div>
  );
}

// ------------------------------------------------------------ banners and states
export function Banner({
  tone = "info",
  title,
  children,
  icon,
}: {
  tone?: "info" | "warning" | "critical" | "good";
  title?: ReactNode;
  children?: ReactNode;
  icon?: IconName;
}) {
  const i: IconName = icon ?? (tone === "good" ? "check" : tone === "info" ? "info" : "alert");
  return (
    <div className={`banner banner-${tone}`} role={tone === "critical" ? "alert" : undefined}>
      <Icon name={i} />
      <div>
        {title && <strong>{title}</strong>} {children}
      </div>
    </div>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div className="state" aria-busy="true">
      <div className="spinner" />
      <span>{label}…</span>
    </div>
  );
}

export function Empty({
  icon = "info",
  title,
  children,
  action,
}: {
  icon?: IconName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="state">
      <Icon name={icon} />
      <h3>{title}</h3>
      {children && <p style={{ maxWidth: "52ch" }}>{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  const code = (error as { code?: string }).code;
  return (
    <div className="state" role="alert">
      <Icon name="alert" style={{ color: "var(--critical)" }} />
      <h3>{code === "NOT_AVAILABLE" ? "Not available yet" : "Something went wrong"}</h3>
      <p style={{ maxWidth: "56ch" }}>
        {error.message}
        {code && (
          <>
            {" "}
            <code>{code}</code>
          </>
        )}
      </p>
      {onRetry && (
        <button className="btn btn-secondary btn-sm" onClick={onRetry}>
          <Icon name="refresh" /> Retry
        </button>
      )}
    </div>
  );
}

// ------------------------------------------------------------ tabs / segmented
export function Tabs<T extends string>({
  value,
  onChange,
  items,
  label,
  segmented = false,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { value: T; label: string; disabled?: boolean }[];
  label: string;
  segmented?: boolean;
}) {
  const role = segmented ? "radiogroup" : "tablist";
  return (
    <div className={`tabs${segmented ? " segmented" : ""}`} role={role} aria-label={label}>
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          role={segmented ? "radio" : "tab"}
          className="tab"
          disabled={it.disabled}
          {...(segmented ? { "aria-checked": value === it.value } : { "aria-selected": value === it.value })}
          onClick={() => onChange(it.value)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            const enabled = items.filter((x) => !x.disabled);
            const idx = enabled.findIndex((x) => x.value === value);
            const next = enabled[(idx + (e.key === "ArrowRight" ? 1 : enabled.length - 1)) % enabled.length];
            onChange(next.value);
            const parent = (e.currentTarget as HTMLElement).parentElement;
            requestAnimationFrame(() =>
              (parent?.querySelector('[aria-selected="true"],[aria-checked="true"]') as HTMLElement | null)?.focus(),
            );
          }}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------ stepper
export interface Step {
  key: string;
  label: string;
  href?: string;
}

export function Stepper({ steps, current, maxReached }: { steps: Step[]; current: string; maxReached: number }) {
  const idx = steps.findIndex((s) => s.key === current);
  return (
    <ol className="stepper" aria-label="Assessment steps">
      {steps.map((s, i) => {
        const state = i < idx ? "done" : i === idx ? "current" : "todo";
        const reachable = i <= maxReached && s.href && i !== idx;
        return (
          <li key={s.key} data-state={state} aria-current={i === idx ? "step" : undefined}>
            <span className="dot">{state === "done" ? <Icon name="check" width={12} height={12} /> : i + 1}</span>
            {reachable ? <Link to={s.href!}>{s.label}</Link> : <span className="label">{s.label}</span>}
          </li>
        );
      })}
    </ol>
  );
}

// ------------------------------------------------------------ switch
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className="switch">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
