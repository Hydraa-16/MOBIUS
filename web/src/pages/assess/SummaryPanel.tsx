import { Link } from "react-router-dom";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { displayName } from "../../lib/names";
import { km } from "../../lib/format";
import { FU_LABEL, GRID_LABEL } from "../../lib/labels";

/** Persistent summary of the assessment so far (blueprint §04). */
export function SummaryPanel() {
  const { state } = useAssessment();
  const { data } = useCatalog();
  const variants = (data?.variants ?? []).filter((v) => state.variantIds.includes(v.id));
  const sub = data?.segments.flatMap((s) => s.subcategories).find((s) => s.code === state.subcategory);
  const s = state.scenario;
  const overrides = Object.keys(s.overrides).filter((k) => !s.user_assumptions.includes(k));
  return (
    <div className="card summary-panel">
      <div className="row row-between">
        <h3>Assessment summary</h3>
        {variants.length > 0 && (
          <Link to="/app/assess/vehicle" className="btn btn-ghost btn-sm">
            Edit
          </Link>
        )}
      </div>
      <dl>
        <div>
          <dt>Vehicles</dt>
          <dd>
            {variants.length ? (
              variants.map((v) => (
                <div key={v.id}>
                  {v.make} {displayName(v)} <span className="subtle">· {v.variant}</span>
                </div>
              ))
            ) : (
              <span className="subtle">None selected</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Functional unit</dt>
          <dd>{sub ? `1 vehicle over ${km(s.lifetime_km)} · per ${FU_LABEL[sub.functional_unit]}` : "—"}</dd>
        </div>
        <div>
          <dt>Boundary · indicator</dt>
          <dd>Cradle-to-grave, 7 stages · GWP100 (IPCC AR6)</dd>
        </div>
        <div>
          <dt>Grid · fuel</dt>
          <dd>
            {GRID_LABEL[s.grid_scenario]} grid · {s.blend} · full chain {s.full_chain ? "on" : "off"}
          </dd>
        </div>
        <div>
          <dt>Changes from defaults</dt>
          <dd>
            {overrides.length} adjusted · {s.user_assumptions.length} user assumption{s.user_assumptions.length === 1 ? "" : "s"}
          </dd>
        </div>
        <div>
          <dt>Dataset version</dt>
          <dd>{s.dataset_version}</dd>
        </div>
      </dl>
    </div>
  );
}
