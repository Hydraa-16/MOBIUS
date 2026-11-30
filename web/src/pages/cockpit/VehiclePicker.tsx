import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "../../components/Icon";
import { PairBadge } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { FU_LABEL, POWERTRAIN_SHORT } from "../../lib/labels";
import { displayName } from "../../lib/names";

const TIER_NOTE = { A: "Planned MVP", B: "Stretch goal", C: "Data pending" } as const;

/** Segment × powertrain picker in a glass popover. Only Tier A pairs with variants can be selected. */
export function VehiclePicker({ anchor, onClose }: { anchor: HTMLElement | null; onClose: () => void }) {
  const { state, setSegment, setSubcategory, toggleVariant } = useAssessment();
  const { data } = useCatalog();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 80, left: 100 });

  useEffect(() => {
    const r = anchor?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 8, left: Math.max(12, Math.min(r.left, window.innerWidth - 732)) });
    ref.current?.querySelector<HTMLElement>('[aria-checked="true"], button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node) && !anchor?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      anchor?.focus();
    };
  }, [anchor, onClose]);

  if (!data) return null;
  const segment = data.segments.find((s) => s.code === state.segment);
  const pairs = data.pairs.filter((p) => p.subcategory_code === state.subcategory);
  const ptName = (c: string) => data.powertrains.find((p) => p.code === c)?.name ?? c;

  return (
    <div ref={ref} className="glass glass-raised popover picker" role="dialog" aria-label="Choose vehicles" style={pos}>
      <div className="panel-head">
        <div>
          <h2>Vehicles</h2>
          <p className="sub">Six segments × nine powertrains, valid pairs only. Pick up to two variants in one functional unit.</p>
        </div>
        <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close vehicle picker">
          <Icon name="x" />
        </button>
      </div>
      <div className="panel-body stack-lg">
        <div className="seg-grid" role="radiogroup" aria-label="Vehicle segment">
          {data.segments.map((s) => (
            <button key={s.code} type="button" role="radio" className="seg" aria-checked={state.segment === s.code} onClick={() => setSegment(s.code)}>
              <Icon name={s.code as IconName} />
              {s.name}
              <small>
                {s.regulatory_codes.join(", ")} · {TIER_NOTE[s.tier]}
              </small>
            </button>
          ))}
        </div>
        {segment && (
          <div className="segmented" role="radiogroup" aria-label="Subcategory">
            {segment.subcategories.map((s) => (
              <button key={s.code} type="button" role="radio" className="tab" aria-checked={state.subcategory === s.code} onClick={() => setSubcategory(s.code)}>
                {s.name} <span className="ink-3">· per {FU_LABEL[s.functional_unit]}</span>
              </button>
            ))}
          </div>
        )}
        {state.subcategory && (
          <div className="stack" role="group" aria-label="Variants" style={{ gap: 6 }}>
            {pairs.map((p) => {
              const variants = data.variants.filter((v) => v.subcategory_code === p.subcategory_code && v.powertrain_code === p.powertrain_code);
              if (p.tier !== "A" || variants.length === 0)
                return (
                  <div key={p.powertrain_code} className="opt" aria-disabled="true">
                    <span className="tick" />
                    <span className="stack" style={{ gap: 2 }}>
                      <strong style={{ fontWeight: 600 }}>{ptName(p.powertrain_code)}</strong>
                      <span className="small ink-3">
                        {p.tier === "B"
                          ? "Attempted only after the Nexon pair passes V1–V18 (go/no-go 9 Dec)."
                          : "Framework ready: taxonomy, functional unit and parameter set exist; no emission data yet."}
                      </span>
                    </span>
                    <PairBadge status={p.status} />
                  </div>
                );
              return variants.map((v) => {
                const on = state.variantIds.includes(v.id);
                return (
                  <button key={v.id} type="button" role="checkbox" aria-checked={on} className="opt" onClick={() => toggleVariant(v.id)}>
                    <span className="tick">{on && <Icon name="check" />}</span>
                    <span className="stack" style={{ gap: 2 }}>
                      <strong style={{ fontWeight: 650 }}>
                        {v.make} {displayName(v)} <span className="ink-3" style={{ fontWeight: 500 }}>· {POWERTRAIN_SHORT[v.powertrain_code]}</span>
                      </strong>
                      <span className="small ink-3">
                        {v.variant}
                        {v.sub_type ? ` · ${v.sub_type}` : ""} · kerb {v.kerb_weight_kg ? `${v.kerb_weight_kg.toLocaleString("en-GB")} kg` : "to confirm"}
                      </span>
                    </span>
                    <PairBadge status={p.status} />
                  </button>
                );
              });
            })}
          </div>
        )}
      </div>
    </div>
  );
}
