import { Page } from "../components/AppShell";
import { Icon, type IconName } from "../components/Icon";
import { Panel } from "../components/ui";

const PHASES: [IconName, string, string][] = [
  ["compare", "Goal and scope", "Same-function vehicles; functional unit by category; cradle-to-grave, seven stages; GWP100 (AR6)."],
  ["layers", "Inventory", "Curated India-specific records and flagged proxies in PostgreSQL, exported to openLCA JSON-LD."],
  ["leaf", "Impact assessment", "One pinned characterisation set, stored with every run. AR5 and AR6 are never mixed."],
  ["bars", "Interpretation", "Stage contributions, one-at-a-time sensitivity, breakeven distance and a quality banner."],
];

const DOC = "https://github.com/Anasarfeen123/MOBIUS/blob/main/docs/methodology.md";

export function Methodology() {
  return (
    <Page
      title="LCA methodology"
      crumbs={[{ to: "/app", label: "Simulation" }, { label: "Methodology" }]}
      actions={
        <a className="btn btn-glass btn-sm" href={DOC}>
          Full document <Icon name="external" />
        </a>
      }
    >
      <Panel title="ISO 14040/14044 structure" sub="A climate-only screening comparison. Conformity is claimed with the structure only." bodyClass="">
        <div className="phase-flow">
          {PHASES.map(([icon, t, d]) => (
            <div key={t}>
              <Icon name={icon} />
              <h3 style={{ fontSize: "var(--t-16)" }}>{t}</h3>
              <p className="ink-2">{d}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Use phase and breakeven, as calculated" sub="Production numbers always come from the openLCA engine; these equations document the method and back the hand checks (V10, V14).">
        <pre className="equations">{`GWP_use,EV  = Σ_y  L_y / (η_batt · k_rw) · 1/η_chg · 1/(1 − λ_T&D) · EF_grid(y)     (2)
GWP_use,ICE = L / (FE_test · k_rw) · (EF_tailpipe + EF_WTT)                            (3)
d*          = (F_EV − F_ICE) / (v_ICE − v_EV)                                          (4)`}</pre>
        <p className="ink-2" style={{ marginTop: 14 }}>
          Real-world adjustment is applied once. Loss and grid years match where published. Tailpipe CO2 is derived: EF × NCV ×
          density × petrol share. End-of-life credits are reported separately and never netted.
        </p>
      </Panel>
    </Page>
  );
}
