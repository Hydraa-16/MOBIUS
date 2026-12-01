import { Page } from "../components/AppShell";
import { Icon, type IconName } from "../components/Icon";
import { Panel } from "../components/ui";

const PHASES: [IconName, string, string][] = [
  ["compare", "Goal & scope", "Set the comparison, functional unit and system boundary."],
  ["layers", "Inventory", "Gather India-specific records; keep proxies and estimates labelled."],
  ["leaf", "Impact assessment", "Apply one pinned IPCC AR6 GWP100 characterisation set."],
  ["chart", "Interpretation", "Read stage contributions, sensitivity, breakeven and data quality."],
];

const STAGES: [IconName, string][] = [
  ["materials", "Materials"],
  ["components", "Components"],
  ["assembly", "Assembly"],
  ["distribution", "Distribution"],
  ["use", "Use"],
  ["maintenance", "Maintenance"],
  ["end_of_life", "End of life"],
];

const FRAME: [string, string][] = [
  ["Goal", "Compare vehicles serving the same function under India-specific assumptions."],
  ["Functional unit", "Vehicle-km for cars and two-wheelers; passenger-km for buses; tonne-km for goods. Three-wheelers follow their use."],
  ["Boundary", "Cradle to grave across seven lifecycle stages."],
  ["Impact", "Climate change · GWP100 · one pinned IPCC AR6 set per run."],
  ["Geography", "Production and use in India. Foreign inputs stay labelled PROXY or ADAPTED."],
  ["Cut-off", "Capital goods and infrastructure are excluded from this screening study."],
];

const DOC = "https://github.com/Anasarfeen123/MOBIUS/blob/main/docs/methodology.md";

export function Methodology() {
  return (
    <Page
      title="LCA methodology"
      crumbs={[{ to: "/app", label: "Simulation" }, { label: "Methodology" }]}
      actions={
        <a className="btn btn-glass btn-sm" href={DOC} target="_blank" rel="noreferrer">
          Full document <Icon name="external" />
        </a>
      }
    >
      <Panel
        title="Study frame"
        sub="A climate-only screening comparison of vehicles with the same function, using transparent India-specific assumptions."
        className="method-panel"
      >
        <dl className="method-frame">
          {FRAME.map(([label, value]) => (
            <div className="method-frame-item" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="method-caveat"><Icon name="info" /> Structure follows ISO 14040/14044; MOBIUS does not claim ISO conformity or third-party critical review.</p>
      </Panel>

      <Panel
        title="Four phases of the assessment"
        sub="The workflow follows the familiar ISO life cycle assessment structure, with each phase carried into the audit trail."
        className="method-panel"
      >
        <ol className="method-phases">
          {PHASES.map(([icon, title, description], index) => (
            <li className="method-phase" key={title}>
              <span className="method-phase-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="method-phase-icon"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel
        title="Cradle-to-grave system boundary"
        sub="Every comparison uses the same seven stages. Stage-level results keep the data quality visible."
        className="method-panel"
      >
        <div className="method-boundary-scroll" role="region" aria-label="Lifecycle stages" tabIndex={0}>
          <ol className="method-boundary" aria-label="Lifecycle stages, from materials to end of life">
            {STAGES.map(([icon, title], index) => (
              <li className="method-stage" key={title}>
                <span className="method-stage-node"><Icon name={icon} /></span>
                <span className="method-stage-title">{title}</span>
                <span className="method-stage-number">{String(index + 1).padStart(2, "0")}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="method-scroll-hint">Scroll sideways to see all seven stages <Icon name="arrowRight" /></p>
        <div className="method-boundary-notes">
          <p><strong>End of life</strong><span>Cut-off approach. Recycling credits are shown separately below zero and never netted into the lifecycle total.</span></p>
          <p><strong>Same boundary</strong><span>Both vehicles use matching stages, functional unit, lifetime and dataset version before a comparison is reported.</span></p>
          <p><strong>Full-chain scenario</strong><span>Off in the base case. When enabled, upstream factors apply to both vehicles; the Indian upstream electricity factor must be sourced.</span></p>
        </div>
      </Panel>

      <Panel
        title="Core calculations"
        sub="The equations describe the method and support hand checks. Production results come from the openLCA engine."
        className="method-panel"
      >
        <div className="method-equations">
          <article className="method-equation method-equation-total">
            <div className="method-equation-head"><span>01</span><h3>Lifecycle total</h3></div>
            <code>GWP_total = GWP_mat + GWP_comp + GWP_asm + GWP_dist + GWP_use + GWP_mnt + GWP_eol</code>
            <p>End-of-life credits are reported separately and sit outside this total.</p>
          </article>
          <article className="method-equation">
            <div className="method-equation-head"><span>02</span><h3>Electric vehicle · use</h3></div>
            <code>GWP_use,EV = Σᵧ [Lᵧ / (η_batt · k_rw) · 1/η_chg · 1/(1 − λ_T&amp;D) · EF_grid(ᵧ)]</code>
            <p>Year-specific distance and grid factors include charging and transmission losses.</p>
          </article>
          <article className="method-equation">
            <div className="method-equation-head"><span>03</span><h3>Combustion vehicle · use</h3></div>
            <code>GWP_use,ICE = L / (FE_test · k_rw) · (EF_tailpipe + EF_WTT)</code>
            <p>Real-world adjustment is applied once; tailpipe CO₂ is derived from fuel properties.</p>
          </article>
          <article className="method-equation method-equation-breakeven">
            <div className="method-equation-head"><span>04</span><h3>Breakeven distance</h3></div>
            <code>d* = (F_EV − F_ICE) / (v_ICE − v_EV)</code>
            <p>Fixed lifecycle emissions are compared with distance-based emissions to find a crossover, when one exists.</p>
          </article>
        </div>
        <div className="method-symbol-group">
          <h3>Key symbols</h3>
          <dl className="method-symbols">
            <div><dt>L, Lᵧ</dt><dd>Lifetime distance; distance travelled in year y (km).</dd></div>
            <div><dt>η_batt</dt><dd>Battery-side EV efficiency (km/kWh).</dd></div>
            <div><dt>η_chg</dt><dd>Charging efficiency from wall energy to battery energy.</dd></div>
            <div><dt>k_rw</dt><dd>Real-world-to-test adjustment; set to 1 for measured real-world inputs.</dd></div>
            <div><dt>λ_T&amp;D</dt><dd>Electricity transmission and distribution loss share.</dd></div>
            <div><dt>EF_grid(y)</dt><dd>Grid emission factor for year y (kg CO₂/kWh).</dd></div>
            <div><dt>F</dt><dd>Fixed lifecycle emissions for each vehicle.</dd></div>
            <div><dt>v</dt><dd>Distance-based emissions per kilometre for each vehicle.</dd></div>
          </dl>
        </div>
        <p className="method-equation-note">Where the published grid year and transmission-loss year differ, MOBIUS shows the year gap. AR5 and AR6 characterisation values are never mixed.</p>
      </Panel>

      <Panel
        title="How results are read"
        sub="An LCA result is conditional on its inputs. MOBIUS shows the stages, sensitivity and data quality alongside the comparison."
        className="method-panel"
      >
        <div className="method-interpretation">
          <div><Icon name="materials" /><p><strong>Stage contributions</strong><span>See where lifecycle emissions occur, with end-of-life credits separate.</span></p></div>
          <div><Icon name="chart" /><p><strong>One-at-a-time sensitivity</strong><span>See which changed input moves the comparison most.</span></p></div>
          <div><Icon name="compare" /><p><strong>Breakeven distance</strong><span>Reported with the lifetime context; no crossover is labelled clearly when none occurs.</span></p></div>
          <div><Icon name="shield" /><p><strong>Data quality</strong><span>PROXY, ADAPTED and ESTIMATED shares remain visible in the result.</span></p></div>
        </div>
        <p className="method-caveat method-reading-caveat"><Icon name="info" /> Any claimed EV advantage depends on the grid factor, energy efficiency, battery data and vehicle lifetime. No result is a universal verdict.</p>
      </Panel>
    </Page>
  );
}
