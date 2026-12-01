import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { STAGES, type Stage } from "../api/types";
import { Icon } from "../components/Icon";
import { QualityBadges } from "../components/ui";
import { DEFAULT_SCENARIO } from "../context/AssessmentContext";
import { EXAMPLES } from "../data/examples";
import { COVERAGE, PARAMETERS, VARIANTS } from "../data/fixtures";
import { breakdown } from "../data/model";
import { pct, tonnes } from "../lib/format";
import { STAGE_LABEL } from "../lib/labels";
import { FIELD_LABEL, VALUE_LABEL } from "../lib/quality";

const STAGE_TEXT: Record<Stage, string> = {
  materials: "Steel by route, aluminium with captive-coal smelting, polymers, glass and copper, scaled from a composition template to the confirmed kerb weight.",
  components: "Electronics, tyres and the traction battery. LFP and NMC are modelled separately; foreign per-kWh values are never relabelled as Indian.",
  assembly: "Plant energy for body, paint and final assembly, on the all-India CEA grid factor.",
  distribution: "Plant-to-dealer logistics by road and rail, using Indian freight factors.",
  use: "Year-by-year grid factor, real-world efficiency, charging and T&D losses for the EV; derived fossil tailpipe CO2 for the pinned blend. Published studies diverge most here.",
  maintenance: "Tyres, fluids and parts that scale with distance, counted in the per-km term so breakeven never leaves them out.",
  end_of_life: "Formal and informal Indian scrapping under the ELV Rules 2025. Recycling credits are reported separately, below zero, never netted.",
};

const scenario = { ...DEFAULT_SCENARIO, ...EXAMPLES[0].scenario };
const ribbon = VARIANTS.map((v) => {
  const b = breakdown(v, scenario);
  const total = STAGES.reduce((s, st) => s + b.stages[st], 0);
  return { v, b, total };
});
const grid = PARAMETERS.find((p) => p.code === "grid_ef")!;
const maxTotal = Math.max(...ribbon.map((r) => r.total));
const evUse = ribbon.find((r) => r.v.powertrain_code === "BEV")!.b.inputs.find((i) => i.code === "grid_ef")!.value;
const gaps = Object.values(COVERAGE).flatMap((c) => c.gaps);

function HeroStack() {
  return (
    <div className="hero-stack" aria-label="A slice of the MOBIUS simulation, illustrative data">
      <div className="glass glass-raised pane pane-ribbon">
        <div className="row between">
          <strong>Lifecycle ribbon</strong>
          <span className="watermark" style={{ position: "static" }}>
            ILLUSTRATIVE
          </span>
        </div>
        {ribbon.map(({ v, b, total }) => (
          <div key={v.id} className="mini-ribbon">
            <span className="who">{v.powertrain_code === "BEV" ? "Nexon.ev" : "Nexon petrol"}</span>
            <span className="mini-track">
              {STAGES.map((st) => (
                <i key={st} style={{ flex: b.stages[st], ["--c" as string]: `var(--stage-${st})` }} />
              ))}
            </span>
            <span className="num ink-2">{tonnes(total)} t</span>
          </div>
        ))}
      </div>
      <div className="glass glass-raised pane pane-source">
        <span className="small ink-3">Grid emission factor</span>
        <span className="figure">
          {grid.base} <small>{grid.unit}</small>
        </span>
        <span className="small ink-2">
          {grid.source?.publisher}, {grid.source?.edition} · {grid.source?.locator}
        </span>
        <QualityBadges quality={grid.quality} />
      </div>
      <div className="glass glass-raised pane pane-gap">
        <span className="badge badge-source_required" style={{ justifySelf: "start" }}>
          <i /> SOURCE REQUIRED
        </span>
        <strong>{gaps.find((g) => g.code === "eta_chg")?.label} · Nexon.ev</strong>
        <span className="small ink-2">{gaps.find((g) => g.code === "eta_chg")?.reason}</span>
        <span className="small ink-3">Official runs stay blocked until it is sourced.</span>
      </div>
    </div>
  );
}

export function Home() {
  const [stage, setStage] = useState<Stage>("use");
  const [lens, setLens] = useState<Stage | null>(null);
  useEffect(() => {
    document.title = "MOBIUS · India-specific vehicle life cycle assessment";
  }, []);

  return (
    <div className="site">
      <header className="glass site-nav">
        <Link className="wordmark" to="/" aria-label="MOBIUS home">
          <img src="/brand/mark-64.png" alt="" width={30} height={30} />
          <span>MOBIUS</span>
        </Link>
        <nav aria-label="Site">
          <Link to="/app/methodology">Methodology</Link>
          <Link to="/app/database">Database</Link>
          <a href="https://github.com/Anasarfeen123/MOBIUS">GitHub</a>
        </nav>
        <Link className="btn btn-primary btn-sm" to="/app">
          Open the simulation
        </Link>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <h1>Trace the true environmental impact of mobility in India.</h1>
            <p className="lede">
              A provenance-first life cycle assessment platform for Indian vehicles. Every input opens at its source page.
              Every result shows how much of it rests on proxies, estimates or open gaps.
            </p>
            <div className="row" style={{ marginTop: 32 }}>
              <Link className="btn btn-primary btn-lg" to="/app">
                Open the simulation <Icon name="arrowRight" />
              </Link>
              <Link className="btn btn-glass btn-lg" to="/app/database">
                Explore the database
              </Link>
            </div>
            <p className="tagline">TRACE · ASSESS · COMPARE · DECIDE</p>
          </div>
          <HeroStack />
        </section>

        <section className="band" aria-labelledby="loop">
          <div className="band-head">
            <h2 id="loop">Seven stages, one connected loop</h2>
            <p className="ink-2">Cradle to grave, climate change only (GWP100, IPCC AR6). The ribbon is the simulation's own chart: pick any stage in it.</p>
          </div>
          <div className="glass stage-explorer">
            <div className="home-ribbon" data-lens={lens ?? undefined} onMouseLeave={() => setLens(null)}>
              {ribbon.map(({ v, b, total }) => (
                <div key={v.id} className="ribbon-row">
                  <span className="who">{v.powertrain_code === "BEV" ? "Nexon.ev" : "Nexon petrol"}</span>
                  <div className="ribbon-track" role="group" aria-label={`${v.powertrain_code === "BEV" ? "Nexon.ev" : "Nexon petrol"} stages`}>
                    {STAGES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className="ribbon-seg"
                        data-stage={st}
                        aria-pressed={stage === st}
                        data-on={lens === st}
                        aria-label={`${STAGE_LABEL[st]}: ${pct(b.stages[st] / total, 0)} of the lifecycle`}
                        style={{ ["--c" as string]: `var(--stage-${st})`, flex: `0 1 ${(b.stages[st] / maxTotal) * 100}%` }}
                        onClick={() => setStage(st)}
                        onMouseEnter={() => {
                          setLens(st);
                          setStage(st);
                        }}
                        onFocus={() => {
                          setLens(st);
                          setStage(st);
                        }}
                        onBlur={() => setLens(null)}
                      >
                        {b.stages[st] / total >= 0.1 && <span>{pct(b.stages[st] / total, 0)}</span>}
                      </button>
                    ))}
                  </div>
                  <span className="total">{tonnes(total)} t</span>
                </div>
              ))}
            </div>
            <div className="stage-detail" aria-live="polite">
              <h3 style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "var(--t-18)" }}>
                <Icon name={stage} style={{ width: 20, height: 20, color: `var(--stage-${stage})` }} />
                {STAGE_LABEL[stage]}
              </h3>
              <p>{STAGE_TEXT[stage]}</p>
              <span className="small ink-3">Stage shares from the illustrative model; not MOBIUS results.</span>
            </div>
          </div>
        </section>

        <section className="band" aria-labelledby="layers">
          <div className="band-head">
            <h2 id="layers">One number, traced end to end</h2>
            <p className="ink-2">What a source published, what the team interpreted, and what the engine calculated are three recorded states. Here is the grid factor that drives the EV use stage.</p>
          </div>
          <ol className="glass trace">
            <li>
              <span className="trace-step">Published</span>
              <span className="figure">
                {grid.base} <small>{grid.unit}</small>
              </span>
              <dl className="kv">
                <dt>Source</dt>
                <dd>{grid.source?.publisher}, {grid.source?.edition}</dd>
                <dt>Locator</dt>
                <dd>{grid.source?.locator}</dd>
                <dt>Licence</dt>
                <dd className="mono">{grid.source?.licence_code}</dd>
              </dl>
            </li>
            <li>
              <span className="trace-step">Interpreted</span>
              <QualityBadges quality={grid.quality} />
              <dl className="kv">
                {grid.quality &&
                  (Object.keys(FIELD_LABEL) as (keyof typeof grid.quality)[]).map((k) => (
                    <div key={k} style={{ display: "contents" }}>
                      <dt>{FIELD_LABEL[k]}</dt>
                      <dd>{VALUE_LABEL[grid.quality![k]]}</dd>
                    </div>
                  ))}
              </dl>
            </li>
            <li>
              <span className="trace-step">Calculated</span>
              <pre className="equations" style={{ padding: 12 }}>{`EF_grid(y) in equation (2)
× energy at the plant
= Nexon.ev charging electricity`}</pre>
              <span className="figure">
                {tonnes(evUse)} <small>t CO2 over 150,000 km</small>
              </span>
              <span className="small ink-3">Illustrative run; every run is a hashed snapshot that reproduces in openLCA Desktop.</span>
            </li>
          </ol>
        </section>

        <section className="band" aria-labelledby="gaps">
          <div className="band-head">
            <h2 id="gaps">Missing data is shown as missing</h2>
            <p className="ink-2">These inputs for the Nexon comparison are not sourced yet. The simulation blocks official runs until they are.</p>
          </div>
          <div className="gap-list">
            {gaps.map((g) => (
              <div key={g.code} className="glass gap-item">
                <span className="badge badge-source_required">
                  <i /> SOURCE REQUIRED
                </span>
                <strong>{g.label}</strong>
                <span className="small ink-2">{g.reason}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="band">
          <div className="glass cta">
            <div>
              <h2>Tata Nexon petrol vs Nexon.ev, over 150,000 km</h2>
              <p className="ink-2">
                The first comparison MOBIUS calculates and validates. No lifecycle total is quoted until all seven stages run on
                pinned inputs and pass checks V1–V18.
              </p>
            </div>
            <Link className="btn btn-primary btn-lg" to="/app">
              Open the simulation <Icon name="arrowRight" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <span>MOBIUS · Team KillCode · Techfest 2026-27, Challenge 2 (Green Auto India)</span>
        <span>ISO 14040/14044 structure; no conformity claimed.</span>
      </footer>
    </div>
  );
}
