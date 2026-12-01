import type { KeyboardEvent } from "react";
import { Icon } from "../../components/Icon";
import { PairBadge } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { useData } from "../../context/DataContext";
import { EXAMPLES } from "../../data/examples";
import { FU_LABEL, POWERTRAIN_SHORT } from "../../lib/labels";
import { displayName } from "../../lib/names";

const TIER_NOTE = { A: "Planned MVP", B: "Stretch goal", C: "Data pending" } as const;

const VEHICLE_PHOTOS: Record<string, { src: string; fallbackSrc: string; reference: string; credit: string; source: string }> = {
  ICE_PETROL: {
    src: "https://imgd.aeplcdn.com/642x336/n/cw/ec/141867/nexon-exterior-right-front-three-quarter-141.jpeg?isig=0&q=80",
    fallbackSrc: "/vehicles/tata-nexon-2023-petrol.jpg",
    reference: "Representative Nexon exterior · CarWale gallery",
    credit: "CarWale",
    source: "https://www.carwale.com/tata-cars/nexon/images/",
  },
  BEV: {
    src: "https://imgd.aeplcdn.com/370x208/n/cw/ec/149123/nexon-ev-exterior-right-front-three-quarter-96.png?isig=0&q=80",
    fallbackSrc: "/vehicles/tata-nexon-ev-2020.png",
    reference: "Representative Nexon EV exterior · CarWale gallery",
    credit: "CarWale",
    source: "https://www.carwale.com/tata-cars/nexon-ev/images/",
  },
};

function SegmentIllustration({ code }: { code: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className="segment-illustration" viewBox="0 0 72 52" aria-hidden="true" {...common}>
      {code === "2W" && <>
        <circle cx="15" cy="38" r="7" /><circle cx="56" cy="38" r="7" />
        <path d="m15 38 10-17h15l13 17H35l-8-11m-2-6-4-4m15 4 5-9h8m-4 0 3 10M31 21l4 17" />
        <path className="segment-accent" d="M24 25h8" />
      </>}
      {code === "3W" && <>
        <circle cx="16" cy="39" r="6" /><circle cx="54" cy="39" r="6" />
        <path d="M11 34v-8l7-4 4-13h19l9 12 8 3 4 8v2H11Zm11-12h22M25 9v13m16-13v13m6 1v11" />
        <path className="segment-accent" d="M25 12h13" />
      </>}
      {code === "CAR" && <>
        <circle cx="19" cy="39" r="6" /><circle cx="53" cy="39" r="6" />
        <path d="M8 36v-6c0-3 2-5 5-6l8-2 8-11c2-2 4-3 7-3h12c4 0 7 2 9 6l5 9 5 2c2 1 3 3 3 5v6H8Z" />
        <path d="m25 22 7-10m3 10 1-10h12l6 10M8 31h7m44 0h6" />
        <path className="segment-accent" d="M13 27h7m40 0h5" />
      </>}
      {code === "BUS" && <>
        <circle cx="18" cy="40" r="5" /><circle cx="55" cy="40" r="5" />
        <path d="M8 36V13c0-2 2-4 4-4h47c2 0 4 2 4 4v23H8Z" />
        <path d="M8 25h55M20 10v14m13-14v14m13-14v14m13-14v14M18 25v11m15-11v11m15-11v11" />
        <path className="segment-accent" d="M11 29h5" />
      </>}
      {code === "LGV" && <>
        <circle cx="19" cy="39" r="6" /><circle cx="52" cy="39" r="6" />
        <path d="M8 35V12h34v23H8Zm34-15h12l10 10v5H42V20Z" />
        <path d="M50 20v10h14m-42-18v23" />
        <path className="segment-accent" d="M13 17h24" />
      </>}
      {code === "MHGV" && <>
        <circle cx="18" cy="40" r="5" /><circle cx="34" cy="40" r="5" /><circle cx="58" cy="40" r="5" />
        <path d="M7 35V12h31v23H7Zm31-15h13l11 10v5H38V20Z" />
        <path d="M42 22v8h16m-43-15v18" />
        <path className="segment-accent" d="M12 17h21" />
      </>}
    </svg>
  );
}

function BodyTypeIllustration({ code }: { code: string }) {
  const profile = code.includes("HATCHBACK")
    ? { body: "M10 43h7l5-13c2-5 6-8 13-9l10-12c2-2 4-3 8-3h17c5 0 9 2 12 7l6 9 12 4c4 1 6 4 6 8v9H10Z", glass: "m39 20 9-11q1-1 4-1h17l8 12Zm40 0-7-12" }
    : code.includes("SUV")
      ? { body: "M10 43h7l5-14c2-5 6-7 12-8l8-13c2-3 5-4 9-4h21c5 0 9 2 12 7l7 10 9 3c4 1 6 4 6 8v11H10Z", glass: "m39 20 8-12q1-1 4-1h19l8 13Zm40 0L71 7" }
      : { body: "M10 43h7l5-13c2-5 6-8 13-9l12-9c3-2 6-3 10-3h11c6 0 10 2 14 7l8 9 12 3c4 1 6 4 6 8v7H10Z", glass: "m39 20 10-9q3-2 8-2h11q5 0 8 5l5 6Zm42 0L73 9" };
  return (
    <svg className="body-type-illustration" viewBox="0 0 124 58" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path className="body-type-shell" d={profile.body} />
      <path d={profile.glass} />
      <path d="M9 35h11m83 0h12M88 23v19" />
      <circle cx="34" cy="43" r="8" /><circle cx="34" cy="43" r="3" />
      <circle cx="91" cy="43" r="8" /><circle cx="91" cy="43" r="3" />
      <path className="body-type-detail" d="M11 29h5m97 4h4" />
    </svg>
  );
}

/** Arrow keys move between options in a radio group, as the ARIA pattern requires. */
function rove(e: KeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step === undefined) return;
  const group = e.currentTarget.parentElement;
  if (!group) return;
  const items = Array.from(group.querySelectorAll<HTMLElement>('button[role="radio"]'));
  if (items.length < 2) return;
  e.preventDefault();
  const i = items.indexOf(e.currentTarget as HTMLElement);
  const next = items[(i + step + items.length) % items.length];
  next.focus();
  next.click();
}

/** Step 1: segment → subcategory → variant, inline. Only Tier A pairs with variants can be chosen. */
export function VehicleStep() {
  const { mode } = useData();
  const { state, setSegment, setSubcategory, toggleVariant, loadExample } = useAssessment();
  const { data } = useCatalog();
  if (!data) return null;
  const segment = data.segments.find((s) => s.code === state.segment);
  const pairs = data.pairs.filter((p) => p.subcategory_code === state.subcategory);
  const ptName = (c: string) => data.powertrains.find((p) => p.code === c)?.name ?? c;
  const selected = data.variants.filter((v) => state.variantIds.includes(v.id));
  const count = state.variantIds.length;
  const full = count >= 2;

  return (
    <div className="stack-lg">
      {mode === "illustrative" && count === 0 && (
        <div className="start-panel">
          <span className="start-icon" aria-hidden="true">
            <Icon name="play" />
          </span>
          <div className="start-text">
            <h3>Start with the demonstration pair</h3>
            <p>
              Tata Nexon petrol against the Nexon.ev 45 kWh, over 150,000 km. This fills the pair and the four open inputs with labelled
              assumptions, so you can walk the whole flow in one step.
            </p>
          </div>
          <div className="start-pair-preview" aria-hidden="true">
            {(["ICE_PETROL", "BEV"] as const).map((code, index) => {
              const photo = VEHICLE_PHOTOS[code];
              return (
                <span className="start-pair-thumb" key={code}>
                  <img
                    src={photo.src}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (image.src !== new URL(photo.fallbackSrc, window.location.href).href) image.src = photo.fallbackSrc;
                      else image.hidden = true;
                    }}
                  />
                  <span>{index === 0 ? "PETROL" : "ELECTRIC"}</span>
                </span>
              );
            })}
            <span className="start-pair-vs">vs</span>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => loadExample(EXAMPLES[0])}>
            <Icon name="play" /> Load example
          </button>
        </div>
      )}
      {count > 0 && (
        <div className="pair-strip" role="status" aria-live="polite">
          <span className="pair-count">
            {count} of 2 selected
          </span>
          <div className="pair-chips">
            {selected.map((v) => (
              <button
                key={v.id}
                type="button"
                className="pair-chip"
                onClick={() => toggleVariant(v.id)}
                aria-label={`Remove ${v.make} ${v.model} from the comparison`}
              >
                {v.make} {displayName(v)}
                <Icon name="x" />
              </button>
            ))}
          </div>
          <span className="small ink-3">
            {count === 1 ? "Add a second vehicle to compare two lifecycles. One vehicle still runs on its own." : "Both vehicles use the assumptions you set in the next step."}
          </span>
        </div>
      )}
      <div className="field">
        <span className="field-caption">Segment</span>
        <div className="seg-grid" role="radiogroup" aria-label="Vehicle segment">
          {data.segments.map((s, i) => (
            <button
              key={s.code}
              type="button"
              role="radio"
              className="seg"
              aria-checked={state.segment === s.code}
              tabIndex={state.segment ? (state.segment === s.code ? 0 : -1) : i === 0 ? 0 : -1}
              onClick={() => setSegment(s.code)}
              onKeyDown={rove}
            >
              <span className="seg-icon" aria-hidden="true"><SegmentIllustration code={s.code} /></span>
              <span className="seg-name">{s.name}</span>
              <span className="seg-meta">
                <span className="seg-code">{s.regulatory_codes.join(" · ")}</span>
                <span className={`seg-tier seg-tier-${s.tier.toLowerCase()}`}>{TIER_NOTE[s.tier]}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {segment && (
        <div className="field">
          <span className="field-caption">Body type</span>
          <div className="body-type-grid" role="radiogroup" aria-label="Body type">
            {segment.subcategories.map((s, i) => (
              <button
                key={s.code}
                type="button"
                role="radio"
                className="body-type-card"
                aria-checked={state.subcategory === s.code}
                tabIndex={state.subcategory ? (state.subcategory === s.code ? 0 : -1) : i === 0 ? 0 : -1}
                onClick={() => setSubcategory(s.code)}
                onKeyDown={rove}
              >
                <span className="body-type-art"><BodyTypeIllustration code={s.code} /></span>
                <span className="body-type-name">{s.name}</span>
                <span className="body-type-check"><Icon name="check" /></span>
              </button>
            ))}
          </div>
          {state.subcategory && (
            <span className="field-help">
              Functional unit: per {FU_LABEL[segment.subcategories.find((x) => x.code === state.subcategory)!.functional_unit]}
            </span>
          )}
        </div>
      )}
      {state.subcategory && (
        <div className="field">
          <span className="field-caption">
            Variants · {full ? "two selected" : count === 1 ? "one selected, add a second" : "choose up to two"}
          </span>
          <div className="variant-grid" role="group" aria-label="Variants">
            {pairs.map((p) => {
              const variants = data.variants.filter((v) => v.subcategory_code === p.subcategory_code && v.powertrain_code === p.powertrain_code);
              if (p.tier !== "A" || variants.length === 0)
                return (
                  <div key={p.powertrain_code} className="opt" aria-disabled="true">
                    <span className="tick" />
                    <span className="stack" style={{ gap: 1 }}>
                      <strong style={{ fontWeight: 600 }}>{ptName(p.powertrain_code)}</strong>
                      <span className="small ink-3">{p.tier === "B" ? "After the Nexon pair passes V1–V18" : "Framework ready, no emission data yet"}</span>
                    </span>
                    <PairBadge status={p.status} />
                  </div>
                );
              return variants.map((v) => {
                const on = state.variantIds.includes(v.id);
                const photo = VEHICLE_PHOTOS[v.powertrain_code];
                return (
                  <div className="vehicle-option" key={v.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      className="vehicle-card"
                      onClick={() => toggleVariant(v.id)}
                    >
                      <span className="vehicle-photo-wrap">
                        {photo ? (
                          <img
                            className="vehicle-photo"
                            src={photo.src}
                            alt={`${v.make} ${displayName(v)} reference photo`}
                            loading="lazy"
                            onError={(event) => {
                              const image = event.currentTarget;
                              if (image.src !== new URL(photo.fallbackSrc, window.location.href).href) image.src = photo.fallbackSrc;
                              else image.hidden = true;
                            }}
                          />
                        ) : (
                          <span className="vehicle-photo-fallback" aria-hidden="true"><Icon name="CAR" /></span>
                        )}
                        <span className="vehicle-photo-type">{POWERTRAIN_SHORT[v.powertrain_code]}</span>
                        <span className="tick vehicle-check">{on && <Icon name="check" />}</span>
                      </span>
                      <span className="vehicle-card-body">
                        <span className="vehicle-card-heading">
                          <strong>
                            {v.make} {displayName(v)}
                          </strong>
                          <PairBadge status={p.status} />
                        </span>
                        <span className="vehicle-card-meta">
                          {v.variant} · kerb {v.kerb_weight_kg ? `${v.kerb_weight_kg.toLocaleString("en-GB")} kg` : "to confirm"}
                        </span>
                        {photo && <span className="vehicle-photo-reference">{photo.reference}</span>}
                      </span>
                    </button>
                    {photo && (
                      <a className="vehicle-photo-credit" href={photo.source} target="_blank" rel="noreferrer">
                        Image via {photo.credit} · view gallery
                      </a>
                    )}
                  </div>
                );
              });
            })}
          </div>
          {pairs.some((p) => p.tier !== "A") && (
            <span className="field-help">
              Greyed rows are in the taxonomy but have no emission data yet. The picker keeps them visible on purpose, so the coverage gap is never hidden.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
