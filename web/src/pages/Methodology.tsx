import { Page } from "../components/AppShell";
import { Icon, type IconName } from "../components/Icon";

const PHASES: [IconName, string, string][] = [
  ["compare", "Goal & scope", "Same-function vehicles; functional unit by category; cradle-to-grave, seven stages; GWP100 (AR6)."],
  ["layers", "Inventory (LCI)", "Curated India-specific records and flagged proxies in PostgreSQL, exported to openLCA JSON-LD."],
  ["leaf", "Impact (LCIA)", "One pinned characterisation set, stored with every run. AR5 and AR6 are never mixed."],
  ["bars", "Interpretation", "Stage contributions, one-at-a-time sensitivity, breakeven distance and a quality banner."],
];

const DOC = "https://github.com/Anasarfeen123/MOBIUS/blob/main/docs/methodology.md";

export function Methodology() {
  return (
    <Page title="Our LCA methodology" lede="Following the ISO 14040/14044 structure for a climate-only screening comparison. Conformity is claimed with the structure only." crumbs={[{ to: "/app", label: "Overview" }, { label: "Methodology" }]}>
      <div className="grid grid-4">
        {PHASES.map(([icon, t, d], i) => (
          <div key={t} className="card stack">
            <Icon name={icon} style={{ width: 24, height: 24, color: "var(--moss)" }} />
            <span className="subtle num" style={{ fontSize: "var(--fs-xs)" }}>
              Phase {i + 1}
            </span>
            <h3>{t}</h3>
            <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
              {d}
            </p>
          </div>
        ))}
      </div>
      <section className="card stack">
        <h3>Use phase, as calculated</h3>
        <pre className="mono" style={{ whiteSpace: "pre-wrap", color: "var(--text-2)", margin: 0, lineHeight: 1.8 }}>
          {`GWP_use,EV  = Σ_y  L_y / (η_batt · k_rw) · 1/η_chg · 1/(1 − λ_T&D) · EF_grid(y)     (2)
GWP_use,ICE = L / (FE_test · k_rw) · (EF_tailpipe + EF_WTT)                            (3)
d*          = (F_EV − F_ICE) / (v_ICE − v_EV)                                          (4)`}
        </pre>
        <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
          Real-world adjustment is applied once. Loss and grid years match where published. Tailpipe CO2 is derived:
          EF × NCV × density × petrol share.
        </p>
      </section>
      <a className="btn btn-secondary" href={DOC} style={{ width: "fit-content" }}>
        Full methodology document <Icon name="external" />
      </a>
    </Page>
  );
}
