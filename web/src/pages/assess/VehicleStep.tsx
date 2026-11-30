import { useNavigate } from "react-router-dom";
import { ExamplePicker } from "../../components/ExamplePicker";
import { Icon, type IconName } from "../../components/Icon";
import { Banner, PairBadge } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { displayName } from "../../lib/names";
import { FU_LABEL, POWERTRAIN_SHORT } from "../../lib/labels";

const TIER_NOTE = {
  A: "Planned MVP",
  B: "Stretch goal",
  C: "Data pending",
} as const;

export function VehicleStep() {
  const nav = useNavigate();
  const { state, setSegment, setSubcategory, toggleVariant } = useAssessment();
  const { data } = useCatalog();
  if (!data) return null;
  const segment = data.segments.find((s) => s.code === state.segment);
  const sub = segment?.subcategories.find((s) => s.code === state.subcategory);
  const pairs = data.pairs.filter((p) => p.subcategory_code === state.subcategory);
  const ptName = (c: string) => data.powertrains.find((p) => p.code === c)?.name ?? c;

  return (
    <>
      <ExamplePicker />
      <section className="card stack-lg" aria-labelledby="seg-h">
        <div className="stack">
          <h2 id="seg-h" style={{ fontSize: "var(--fs-lg)" }}>
            1 · Vehicle segment
          </h2>
          <p className="muted">
            Six segments aligned with India's regulatory categories. Only the planned MVP can be calculated in this build;
            other segments show what data they still need.
          </p>
        </div>
        <div className="vehicle-grid" role="radiogroup" aria-label="Vehicle segment">
          {data.segments.map((s) => (
            <button
              key={s.code}
              type="button"
              role="radio"
              className="choice"
              aria-checked={state.segment === s.code}
              onClick={() => setSegment(s.code)}
            >
              <Icon name={s.code as IconName} />
              {s.name}
              <small>
                {s.regulatory_codes.join(", ")} · {TIER_NOTE[s.tier]}
              </small>
            </button>
          ))}
        </div>

        {segment && (
          <div className="stack">
            <h3 style={{ fontSize: "var(--fs-md)" }}>Subcategory</h3>
            <div className="chip-list" role="radiogroup" aria-label="Subcategory">
              {segment.subcategories.map((s) => (
                <button
                  key={s.code}
                  type="button"
                  role="radio"
                  aria-checked={state.subcategory === s.code}
                  className="tab"
                  style={{ border: "1px solid var(--line)" }}
                  onClick={() => setSubcategory(s.code)}
                >
                  {s.name}
                  <span className="subtle" style={{ marginLeft: 6, fontWeight: 500 }}>
                    per {FU_LABEL[s.functional_unit]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {sub && (
        <section className="card stack-lg" aria-labelledby="pt-h">
          <div className="stack">
            <h2 id="pt-h" style={{ fontSize: "var(--fs-lg)" }}>
              2 · Powertrain and variant
            </h2>
            <p className="muted">
              Select up to two variants to compare. Comparisons are only allowed within one functional unit.
            </p>
          </div>
          {pairs.length === 0 && <p className="muted">No valid powertrain pairs are defined for this subcategory.</p>}
          <div className="option-list" role="group" aria-label="Variants">
            {pairs.map((p) => {
              const variants = data.variants.filter(
                (v) => v.subcategory_code === p.subcategory_code && v.powertrain_code === p.powertrain_code,
              );
              const runnable = p.tier === "A" && variants.length > 0;
              if (!runnable)
                return (
                  <div key={p.powertrain_code} className="option" aria-disabled="true" style={{ cursor: "default" }}>
                    <span className="tick" />
                    <span className="stack" style={{ gap: 2 }}>
                      <strong style={{ color: "var(--text-2)" }}>{ptName(p.powertrain_code)}</strong>
                      <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
                        {p.tier === "B"
                          ? "Attempted only after the Nexon pair passes V1–V18 (go/no-go on 9 Dec)."
                          : "Framework ready: taxonomy, functional unit and parameter set exist; no emission data sourced yet."}
                      </span>
                    </span>
                    <PairBadge status={p.status} />
                  </div>
                );
              return variants.map((v) => {
                const on = state.variantIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    className="option"
                    onClick={() => toggleVariant(v.id)}
                  >
                    <span className="tick">{on && <Icon name="check" />}</span>
                    <span className="stack" style={{ gap: 2 }}>
                      <strong>
                        {v.make} {displayName(v)}{" "}
                        <span className="muted" style={{ fontWeight: 500 }}>
                          · {POWERTRAIN_SHORT[v.powertrain_code]}
                        </span>
                      </strong>
                      <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
                        {v.variant}
                        {v.sub_type ? ` · ${v.sub_type}` : ""} · kerb weight{" "}
                        {v.kerb_weight_kg ? `${v.kerb_weight_kg.toLocaleString("en-GB")} kg` : "to confirm"}
                      </span>
                    </span>
                    <PairBadge status={p.status} />
                  </button>
                );
              });
            })}
          </div>
          {data.missing.includes("variants") && (
            <Banner tone="warning" title="Variants are not available from this API yet.">
              <code>GET /api/v1/variants</code> is part of the proposed contract (Track 3).
            </Banner>
          )}
        </section>
      )}

      <div className="step-actions">
        <span />
        <button
          className="btn btn-primary"
          disabled={state.variantIds.length === 0}
          onClick={() => nav("/app/assess/parameters")}
        >
          Next: parameters <Icon name="arrowRight" />
        </button>
      </div>
    </>
  );
}
