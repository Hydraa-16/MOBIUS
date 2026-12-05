import { useState } from "react";
import { STAGES } from "../../api/types";
import { Icon, type IconName } from "../../components/Icon";
import { QualityBadges } from "../../components/ui";
import { PARAMETERS } from "../../data/fixtures";
import { tonnes } from "../../lib/format";
import { GRID_LABEL } from "../../lib/labels";
import { labelsFor, LABEL_MEANING, type QualityLabel } from "../../lib/quality";
import { ev, gaps, grid, PAIR, petrol, scenario } from "./data";
import { IconChip } from "./tiles";

/* ---------------------------------------------------------------- five tabs, one run */
const STEPS: { label: string; text: string }[] = [
  { label: "Vehicles", text: "Pick a segment, a body type and the variants to compare." },
  { label: "Scenario", text: "Choose the grid pathway, the fuel blend and how far the chain reaches." },
  { label: "Missing data", text: "Every input without a source is listed. Source it, or enter a labelled assumption." },
  { label: "Parameters", text: "Adjust any sourced value inside its range; each one keeps its quality labels." },
  { label: "Results", text: "Stage totals, the difference, breakeven and the share resting on proxies." },
];

function StepPreview({ step }: { step: number }) {
  if (step === 0)
    return (
      <div className="pv-vehicles">
        {PAIR.map((c) => (
          <div key={c.key} className="pv-vehicle">
            <img src={c.photo.tile} alt="" width={1200} height={675} />
            <span className="pv-check">
              <Icon name="check" />
            </span>
            <strong>{c.name}</strong>
            <span>{c.spec}</span>
          </div>
        ))}
      </div>
    );
  if (step === 1)
    return (
      <dl className="pv-rows">
        <div>
          <dt>Grid pathway</dt>
          <dd>{GRID_LABEL[scenario.grid_scenario]}</dd>
        </div>
        <div>
          <dt>Fuel blend</dt>
          <dd>{scenario.blend}</dd>
        </div>
        <div>
          <dt>Full chain</dt>
          <dd>{scenario.full_chain ? "On" : "Off"}</dd>
        </div>
        <div>
          <dt>Lifetime</dt>
          <dd className="num">
            {scenario.lifetime_km.toLocaleString("en-US")} km · {scenario.years} years
          </dd>
        </div>
      </dl>
    );
  if (step === 2)
    return (
      <ul className="pv-gaps">
        {gaps.map((g) => (
          <li key={g.code}>
            <span>{g.label}</span>
            <span className="badge badge-source_required">
              <i /> SOURCE REQUIRED
            </span>
          </li>
        ))}
      </ul>
    );
  if (step === 3)
    return (
      <ul className="pv-params">
        {PARAMETERS.filter((p) => p.quality).slice(0, 3).map((p) => (
          <li key={p.code}>
            <span>
              <strong>{p.label}</strong>
              <QualityBadges quality={p.quality} />
            </span>
            <span className="num">
              {p.base} <small>{p.unit}</small>
            </span>
          </li>
        ))}
      </ul>
    );
  const diff = ev.total - petrol.total;
  return (
    <div className="pv-results">
      {[petrol, ev].map((r) => (
        <div key={r.v.id} className="pv-result-row">
          <span>{r.name}</span>
          <span className="mini-track">
            {STAGES.map((st) => (
              <i key={st} style={{ flex: r.b.stages[st], ["--c" as string]: `var(--stage-${st})` }} />
            ))}
          </span>
          <span className="num">{tonnes(r.total)} t</span>
        </div>
      ))}
      <div className="pv-diff">
        <span>EV − petrol</span>
        <strong className="num">
          {diff >= 0 ? "+" : "−"}
          {tonnes(Math.abs(diff))} <small>t CO2e</small>
        </strong>
      </div>
      <span className="pv-note">Illustrative model with labelled assumptions, not a MOBIUS result.</span>
    </div>
  );
}

export function RunSteps() {
  const [step, setStep] = useState(0);
  return (
    <section className="home-section" aria-labelledby="steps-title">
      <div className="section-head">
        <h2 id="steps-title">
          Five tabs, <em className="serif">one</em> run
        </h2>
        <p>The simulation asks one question per tab, so nothing is decided by accident.</p>
      </div>
      <div className="run-steps">
        <div className="run-step-list" role="tablist" aria-label="Simulation steps" aria-orientation="vertical">
          {STEPS.map((s, i) => (
            <button
              key={s.label}
              type="button"
              role="tab"
              id={`run-step-${i}`}
              aria-selected={step === i}
              aria-controls="run-step-panel"
              className="run-step"
              onClick={() => setStep(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  const n = (i + (e.key === "ArrowDown" ? 1 : STEPS.length - 1)) % STEPS.length;
                  setStep(n);
                  document.getElementById(`run-step-${n}`)?.focus();
                }
              }}
              tabIndex={step === i ? 0 : -1}
            >
              <span className="run-step-n serif">{i + 1}</span>
              <span className="run-step-copy">
                <strong>{s.label}</strong>
                <span>{s.text}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="run-step-panel" role="tabpanel" id="run-step-panel" aria-labelledby={`run-step-${step}`}>
          <div className="run-step-window">
            <div className="run-step-bar" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s.label} data-on={i === step} data-done={i < step}>
                  {i < step ? <Icon name="check" /> : i + 1}
                </span>
              ))}
            </div>
            <div key={step} className="run-step-body">
              <StepPreview step={step} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- who it is for */
const AUDIENCES: { icon: IconName; who: string; job: string }[] = [
  { icon: "methodology", who: "Policy and research analysts", job: "Test how India-specific assumptions change an EV and petrol comparison, and see how much of each answer rests on proxy data." },
  { icon: "curator", who: "Data curators", job: "Read each value from its source page, record six quality fields, and hold back anything without a licence or a primary-source read." },
  { icon: "layers", who: "OEM and supplier ESG teams", job: "Find the stage and material hotspots for a vehicle, with every factor open at its source." },
];

export function Audiences() {
  return (
    <section className="home-section audiences" aria-labelledby="aud-title">
      <div className="audiences-lead">
        <h2 id="aud-title">
          For people who <em className="serif">check</em> the numbers
        </h2>
        <p>MOBIUS is built for long desk sessions where every figure may be questioned.</p>
      </div>
      <ul className="audience-list">
        {AUDIENCES.map((a) => (
          <li key={a.who}>
            <IconChip name={a.icon} />
            <div>
              <h3>{a.who}</h3>
              <p>{a.job}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- eight labels */
const LABELS = Object.keys(LABEL_MEANING) as QualityLabel[];
const seedCount = (l: QualityLabel) => PARAMETERS.filter((p) => p.quality && labelsFor(p.quality).includes(l)).length;

export function LabelDeck() {
  const [i, setI] = useState(LABELS.indexOf("PROXY"));
  const go = (d: number) => setI((n) => (n + d + LABELS.length) % LABELS.length);
  return (
    <section className="home-section" aria-labelledby="labels-title">
      <div className="section-head">
        <h2 id="labels-title">
          Eight labels, never <em className="serif">hidden</em>
        </h2>
        <p>Six stored fields become eight labels. Several can apply at once, and every result reports its share of each.</p>
      </div>
      <div className="deck" aria-roledescription="carousel" aria-label="Quality labels">
        <div className="deck-stage">
          {LABELS.map((l, k) => {
            let off = k - i;
            if (off > LABELS.length / 2) off -= LABELS.length;
            if (off < -LABELS.length / 2) off += LABELS.length;
            const hidden = Math.abs(off) > 2;
            const count = seedCount(l);
            return (
              <article
                key={l}
                className="deck-card"
                style={{ ["--off" as string]: off }}
                data-hidden={hidden || undefined}
                aria-hidden={off !== 0}
                aria-label={`${l.replace("_", " ")}, ${k + 1} of ${LABELS.length}`}
                onClick={() => off !== 0 && setI(k)}
              >
                <span className={`badge badge-${l.toLowerCase()}`}>
                  <i /> {l.replace("_", " ")}
                </span>
                <p className="deck-meaning">{LABEL_MEANING[l]}.</p>
                <span className="deck-count">
                  <span className="serif">{count}</span> {count === 1 ? "seed input carries" : "seed inputs carry"} this label
                </span>
              </article>
            );
          })}
        </div>
        <div className="deck-controls">
          <button type="button" className="pill-icon" onClick={() => go(-1)} aria-label="Previous label">
            <Icon name="arrowLeft" />
          </button>
          <span className="deck-pos num" aria-live="polite">
            {i + 1} / {LABELS.length}
          </span>
          <button type="button" className="pill-icon" onClick={() => go(1)} aria-label="Next label">
            <Icon name="arrowRight" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- open methods */
const METHODS: { mark: string; name: string; role: string }[] = [
  { mark: "Ol", name: "openLCA", role: "Unmodified calculation engine; every run reproduces in openLCA Desktop." },
  { mark: "Ar6", name: "IPCC AR6", role: "GWP100 characterisation for climate change, the only impact category." },
  { mark: "Cea", name: "CEA CO2 Baseline Database", role: `Indian grid emission factor, ${grid.source?.edition ?? "current edition"}.` },
  { mark: "Iso", name: "ISO 14040/14044", role: "Report structure followed; no conformity is claimed." },
  { mark: "Elv", name: "ELV Rules 2025", role: "Formal and informal Indian scrapping in the end-of-life stage." },
];

export function Methods() {
  const [i, setI] = useState(0);
  const m = METHODS[i];
  return (
    <section className="home-section methods" aria-labelledby="methods-title">
      <div className="methods-card">
        <div className="section-head">
          <h2 id="methods-title">
            Built on <em className="serif">open</em> methods
          </h2>
          <p>Public standards and published Indian data, cited where they are used.</p>
        </div>
        <div className="method-fan" role="group" aria-label="Methods and sources">
          {METHODS.map((x, k) => (
            <button key={x.name} type="button" className="method-tile" aria-pressed={k === i} style={{ ["--k" as string]: k - (METHODS.length - 1) / 2 }} onClick={() => setI(k)} onMouseEnter={() => setI(k)} aria-label={x.name}>
              <span className="serif">{x.mark}</span>
            </button>
          ))}
        </div>
        <div className="method-caption" aria-live="polite">
          <strong>{m.name}</strong>
          <span>{m.role}</span>
        </div>
      </div>
    </section>
  );
}
