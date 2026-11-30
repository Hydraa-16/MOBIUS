import { useState } from "react";
import { Link } from "react-router-dom";
import { STAGES, type Stage } from "../api/types";
import { Icon } from "../components/Icon";
import { Logo } from "../components/ui";
import { STAGE_LABEL } from "../lib/labels";

const STAGE_TEXT: Record<Stage, string> = {
  materials: "Steel by route, aluminium with captive-coal smelting, polymers, glass and copper, scaled from a composition template to the confirmed kerb weight.",
  components: "Electronics, tyres and the traction battery. LFP and NMC are modelled separately, and foreign per-kWh values are never relabelled as Indian.",
  assembly: "Plant energy for body, paint and final assembly, on the grid factor of the plant's location.",
  distribution: "Plant-to-dealer logistics by road and rail, using Indian freight factors.",
  use: "Year-by-year grid factor, real-world efficiency, charging and T&D losses for the EV; derived fossil tailpipe CO2 for the pinned blend. This is where published studies diverge most.",
  maintenance: "Tyres, fluids and parts that scale with distance, counted in the per-km term so the breakeven view never leaves them out.",
  end_of_life: "Formal and informal Indian scrapping scenarios under the ELV Rules 2025. Recycling credits are reported separately, below zero, and never netted.",
};

export function Home() {
  const [stage, setStage] = useState<Stage>("use");
  return (
    <div>
      <header className="site-nav">
        <Logo />
        <nav aria-label="Site">
          <Link to="/app/methodology">Methodology</Link>
          <Link to="/app/database">Database</Link>
          <Link to="/app/compare">Explore</Link>
          <a href="https://github.com/Anasarfeen123/MOBIUS">About</a>
        </nav>
        <Link className="btn btn-primary btn-sm" to="/app/assess">
          Get started
        </Link>
      </header>

      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">Automotive life cycle assessment · India</span>
            <h1 style={{ marginTop: 16 }}>
              Trace the true environmental impact of <em>mobility in India.</em>
            </h1>
            <p className="lede">
              A provenance-first, India-specific life cycle assessment platform for vehicles. Every input opens at its
              source page; every result links to the run that produced it.
            </p>
            <div className="row hero-cta">
              <Link className="btn btn-primary" to="/app/assess">
                Assess a vehicle <Icon name="arrowRight" />
              </Link>
              <Link className="btn btn-secondary" to="/app/database">
                Explore the database
              </Link>
            </div>
            <p className="tagline">TRACE · ASSESS · COMPARE · DECIDE</p>
          </div>
          <div className="hero-art">
            <img src="/brand/mark-hero.webp" alt="The MOBIUS ribbon mark: one continuous loop for one connected lifecycle" />
          </div>
        </section>

        <div className="pillars">
          <div>
            <Icon name="leaf" />
            <strong>India-specific data</strong>
            CEA grid factors by version and fiscal year, Indian steel and aluminium routes, E20 fuel.
          </div>
          <div>
            <Icon name="layers" />
            <strong>Full lifecycle</strong>
            Cradle to grave in seven stages, each labelled with its data fidelity.
          </div>
          <div>
            <Icon name="shield" />
            <strong>Source provenance</strong>
            Six quality fields per value. PROXY and ESTIMATED shares reported on every result.
          </div>
          <div>
            <Icon name="bars" />
            <strong>Reproducible</strong>
            Unmodified openLCA engine, immutable dataset versions, hashed run snapshots.
          </div>
        </div>

        <section className="section" aria-labelledby="lc">
          <span className="eyebrow">The boundary</span>
          <h2 id="lc">Seven stages, one connected loop.</h2>
          <div className="lifecycle-rail" role="group" aria-label="Lifecycle stages">
            {STAGES.map((s, i) => (
              <button key={s} aria-pressed={stage === s} onClick={() => setStage(s)}>
                <Icon name={s} />
                <span className="subtle num" style={{ fontSize: "var(--fs-xs)" }}>
                  0{i + 1}
                </span>
                {STAGE_LABEL[s]}
              </button>
            ))}
          </div>
          <p className="muted" style={{ maxWidth: "72ch", minHeight: "3em" }} aria-live="polite">
            <strong style={{ color: "var(--text)" }}>{STAGE_LABEL[stage]}.</strong> {STAGE_TEXT[stage]}
          </p>
        </section>

        <section className="section" aria-labelledby="pv">
          <span className="eyebrow">Provenance first</span>
          <h2 id="pv">What a source published, what we interpreted, what the engine calculated.</h2>
          <div className="grid grid-3">
            {[
              ["Source", "Every value keeps its document, page locator, licence and dataset version. Citation is not permission; only the licence record is."],
              ["Calculate", "openLCA performs every calculation through its official IPC client, so any run can be reproduced in openLCA Desktop."],
              ["Compare", "Results are reported as ranges and sensitivities. Any EV advantage is conditional on grid factor, efficiency, battery factor and lifetime."],
            ].map(([t, d]) => (
              <div key={t} className="card">
                <h3>{t}</h3>
                <p className="muted" style={{ marginTop: 8 }}>
                  {d}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="mvp">
          <div className="card row row-between">
            <div className="stack" style={{ maxWidth: "60ch" }}>
              <span className="eyebrow">Demonstration case</span>
              <h2 id="mvp" style={{ fontSize: "var(--fs-xl)" }}>
                Tata Nexon petrol vs Nexon.ev, over 150,000 km
              </h2>
              <p className="muted">
                The first comparison MOBIUS calculates and validates. No lifecycle total is quoted until all seven stages
                have run on pinned inputs and passed checks V1–V18.
              </p>
            </div>
            <Link className="btn btn-primary" to="/app/assess">
              Start the assessment <Icon name="arrowRight" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <span>MOBIUS · Team KillCode · Techfest 2026-27, Challenge 2 (Green Auto India)</span>
        <span>Climate change only (GWP100, IPCC AR6). ISO 14040/14044 structure; no conformity claimed.</span>
      </footer>
    </div>
  );
}
