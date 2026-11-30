// Source Inspector drawer. Owner: Track 5 (Siddharth). Track 4 provides the trigger contract
// (context/InspectorContext.tsx) and this first rendering from real fixture/API metadata.
// TODO(T5): GET /api/v1/sources/{id} for licence permissions, document SHA-256 and history.
import { useEffect, useRef } from "react";
import type { QualityFields, SourceRef } from "../api/types";
import { useInspector, type InspectTarget } from "../context/InspectorContext";
import { mass, num, pct } from "../lib/format";
import { STAGE_LABEL } from "../lib/labels";
import { FIELD_LABEL, VALUE_LABEL } from "../lib/quality";
import { Icon } from "./Icon";
import { Banner, QualityBadges } from "./ui";

function SourceBlock({ source }: { source: SourceRef | null }) {
  if (!source)
    return (
      <Banner tone="warning" title="No source on record.">
        This value is a team estimate or a gap. It cannot be marked VERIFIED until it is sourced and reviewed by two members.
      </Banner>
    );
  return (
    <dl className="kv">
      <dt>Source</dt>
      <dd>{source.title}</dd>
      {source.publisher && (
        <>
          <dt>Publisher</dt>
          <dd>{source.publisher}</dd>
        </>
      )}
      {source.edition && (
        <>
          <dt>Edition</dt>
          <dd>{source.edition}</dd>
        </>
      )}
      <dt>Locator</dt>
      <dd>{source.locator}</dd>
      <dt>Citation key</dt>
      <dd className="mono">{source.citation_key}</dd>
      <dt>Licence</dt>
      <dd className="mono">{source.licence_code ?? "—"}</dd>
    </dl>
  );
}

function FieldsBlock({ q }: { q: QualityFields | null }) {
  if (!q) return null;
  return (
    <dl className="kv">
      {(Object.keys(FIELD_LABEL) as (keyof QualityFields)[]).map((k) => (
        <div key={k} style={{ display: "contents" }}>
          <dt>{FIELD_LABEL[k]}</dt>
          <dd>{VALUE_LABEL[q[k]] ?? q[k]}</dd>
        </div>
      ))}
    </dl>
  );
}

function Body({ t }: { t: InspectTarget }) {
  switch (t.kind) {
    case "parameter": {
      const p = t.parameter;
      return (
        <>
          <div className="stack">
            <span className="eyebrow">Parameter</span>
            <div className="stat-value">
              {t.value ?? p.base ?? "—"}
              <small>{p.unit}</small>
            </div>
            <QualityBadges quality={p.quality} userAssumption={t.userAssumption} />
            <p className="muted">{p.why}</p>
            {p.note && <p className="subtle" style={{ fontSize: "var(--fs-sm)" }}>{p.note}</p>}
          </div>
          <section className="stack">
            <h4>Source</h4>
            <SourceBlock source={p.source} />
          </section>
          <section className="stack">
            <h4>Quality fields</h4>
            <FieldsBlock q={p.quality} />
          </section>
        </>
      );
    }
    case "input":
      return (
        <>
          <div className="stack">
            <span className="eyebrow">{STAGE_LABEL[t.input.stage]}</span>
            <div className="stat-value">
              {mass(t.input.value)}
              <small>{pct(t.input.share_of_total)} of total</small>
            </div>
            <QualityBadges quality={t.input.quality} />
          </div>
          <section className="stack">
            <h4>Source</h4>
            <SourceBlock source={t.input.source} />
          </section>
          <section className="stack">
            <h4>Quality fields</h4>
            <FieldsBlock q={t.input.quality} />
          </section>
          <section className="stack">
            <h4>Calculation context</h4>
            <dl className="kv">
              <dt>Run</dt>
              <dd className="mono">{t.run.run_id}</dd>
              <dt>Dataset version</dt>
              <dd>{t.run.dataset_version}</dd>
              <dt>Engine</dt>
              <dd>{t.run.engine}</dd>
            </dl>
          </section>
        </>
      );
    case "stage": {
      const inputs = t.run.inputs.filter((i) => i.stage === t.stage.stage);
      return (
        <>
          <div className="stack">
            <span className="eyebrow">{t.variantName}</span>
            <div className="stat-value">
              {mass(t.stage.kg_co2e)}
              <small>{pct(t.stage.kg_co2e / t.run.total_kg_co2e)} of total</small>
            </div>
          </div>
          <section className="stack">
            <h4>Inputs in this stage</h4>
            {inputs.map((i) => (
              <div key={i.code} className="card card-tight stack">
                <div className="row row-between">
                  <strong style={{ fontSize: "var(--fs-sm)" }}>{i.label}</strong>
                  <span className="num">{num(i.value, 0)} {i.unit}</span>
                </div>
                <QualityBadges quality={i.quality} />
                <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
                  {i.source ? `${i.source.publisher ?? i.source.title} · ${i.source.locator}` : "No source on record"}
                </span>
              </div>
            ))}
          </section>
        </>
      );
    }
    case "run":
      return (
        <dl className="kv">
          <dt>Run</dt>
          <dd className="mono">{t.run.run_id}</dd>
          <dt>Snapshot SHA-256</dt>
          <dd className="mono">{t.run.snapshot_hash}</dd>
          <dt>Dataset version</dt>
          <dd>{t.run.dataset_version}</dd>
          <dt>Engine</dt>
          <dd>{t.run.engine}</dd>
          {Object.entries(t.run.versions).map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}>
              <dt>{k}</dt>
              <dd className="mono">{v}</dd>
            </div>
          ))}
        </dl>
      );
  }
}

function titleOf(t: InspectTarget): string {
  switch (t.kind) {
    case "parameter":
      return t.parameter.label;
    case "input":
      return t.input.label;
    case "stage":
      return STAGE_LABEL[t.stage.stage];
    case "run":
      return `Reproducibility · ${t.variantName}`;
  }
}

export function SourceInspector() {
  const { target, close } = useInspector();
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!target) return;
    opener.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [target, close]);

  if (!target) return null;
  return (
    <>
      <div className="drawer-scrim" onClick={close} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Source Inspector: ${titleOf(target)}`}>
        <header>
          <div>
            <span className="eyebrow">Source Inspector</span>
            <h3 style={{ marginTop: 4 }}>{titleOf(target)}</h3>
          </div>
          <button ref={closeRef} className="btn btn-ghost btn-icon" onClick={close} aria-label="Close inspector">
            <Icon name="x" />
          </button>
        </header>
        <div className="drawer-body">
          <Body t={target} />
        </div>
      </aside>
    </>
  );
}
