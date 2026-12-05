import { lazy, Suspense, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Link } from "react-router-dom";
import { STAGES } from "../api/types";
import { Icon } from "../components/Icon";
import { QualityBadges } from "../components/ui";
import { pct, tonnes } from "../lib/format";
import { STAGE_LABEL } from "../lib/labels";
import { evGridUse, gaps, grid, PAIR, ribbon, useTitle } from "./site/data";
import { Audiences, LabelDeck, Methods, RunSteps } from "./site/sections";
import { GapTile, GridTile, HashTile, RibbonTile, VehicleTile } from "./site/tiles";

/** The fluid behind the headline pulls in three.js, so it loads only on this page and after first paint. */
const HeroLiquid = lazy(() => import("@/components/ui/pixel-liquid-bg"));

/** A fixed scatter of sparkles behind the headline: positions and timings are seeded, so renders match. */
const SPARKS = Array.from({ length: 26 }, (_, n) => {
  const r = (k: number) => {
    const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: `${8 + r(1) * 84}%`,
    top: `${6 + r(2) * 88}%`,
    ["--sz" as string]: `${2.5 + r(3) * 4}px`,
    ["--tw" as string]: `${1.8 + r(4) * 2.6}s`,
    animationDelay: `${-r(5) * 4}s`,
  } as React.CSSProperties;
});

type Side = "left" | "right";
const TILES: { id: string; side: Side; label: string; node: ReactNode; photo?: boolean }[] = [
  { id: "grid", side: "left", label: "A sourced input with its quality labels", node: <GridTile /> },
  { id: "ribbon", side: "left", label: "The lifecycle ribbon", node: <RibbonTile /> },
  { id: "petrol", side: "left", label: "Nexon petrol", node: <VehicleTile which="ICE_PETROL" />, photo: true },
  { id: "gap", side: "right", label: "An open data gap", node: <GapTile /> },
  { id: "hash", side: "right", label: "A hashed run snapshot", node: <HashTile /> },
  { id: "ev", side: "right", label: "Nexon.ev", node: <VehicleTile which="BEV" />, photo: true },
];

type Wire = { d: string; x0: number; y0: number; x1: number; y1: number };

/** Hairlines from each tile's inner edge to the headline. Layout offsets ignore the entrance
 *  transforms, so every line lands where its tile comes to rest. */
function useWires(stage: RefObject<HTMLElement>, core: RefObject<HTMLElement>) {
  const [wires, setWires] = useState<Wire[]>([]);
  useLayoutEffect(() => {
    const el = stage.current;
    const mid = core.current;
    if (!el || !mid) return;
    const measure = () => {
      if (getComputedStyle(el).getPropertyValue("--connect").trim() !== "1") return setWires([]);
      const top = mid.offsetTop + 56;
      const bottom = mid.offsetTop + mid.offsetHeight - 56;
      const out: Wire[] = [];
      el.querySelectorAll<HTMLElement>("[data-side]").forEach((t) => {
        const left = t.dataset.side === "left";
        const x0 = left ? t.offsetLeft + t.offsetWidth : t.offsetLeft;
        const y0 = t.offsetTop + t.offsetHeight / 2;
        const x1 = left ? mid.offsetLeft - 20 : mid.offsetLeft + mid.offsetWidth + 20;
        const y1 = Math.min(Math.max(y0, top), bottom);
        const k = (x1 - x0) * 0.5;
        out.push({ d: `M${x0},${y0} C${x0 + k},${y0} ${x1 - k},${y1} ${x1},${y1}`, x0, y0, x1, y1 });
      });
      setWires(out);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stage, core]);
  return wires;
}

function Hero() {
  const stage = useRef<HTMLElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const wires = useWires(stage, core);
  return (
    <section className="constellation" ref={stage} aria-labelledby="hero-title">
      <svg className="wires" aria-hidden="true">
        {wires.map((w, i) => (
          <g key={i} style={{ ["--i" as string]: i }}>
            <path d={w.d} pathLength={1} />
            <circle className="port" cx={w.x0} cy={w.y0} r={3.5} />
            <circle className="end" cx={w.x1} cy={w.y1} r={2.5} />
          </g>
        ))}
      </svg>
      <div className="constellation-core" ref={core}>
        <Suspense fallback={null}>
          <HeroLiquid className="hero-liquid" aria-hidden="true" pixelSize={14} resolution={0.35} mouseForce={7} cursorSize={120} />
        </Suspense>
        <div className="hero-glow" aria-hidden="true">
          {SPARKS.map((k, n) => (
            <b key={n} style={k} />
          ))}
        </div>
        <h1 id="hero-title">
          Trace the <em className="serif">true</em> environmental impact of mobility in India.
        </h1>
        <p>A life cycle assessment platform for Indian vehicles where every input opens at its source, and every result says how sure it is.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary btn-lg" to="/app">
            Open the simulation <Icon name="arrowRight" />
          </Link>
          <Link className="btn btn-glass btn-lg" to="/stages">
            How it works
          </Link>
        </div>
        <span className="hero-mode">
          <i /> Tiles show illustrative data from the simulation
        </span>
      </div>
      <ul className="tiles" aria-label="A slice of the simulation, illustrative data">
        {TILES.map((t, i) => (
          <li key={t.id} className={`tile tile-at-${t.id}`} data-side={t.side} data-photo={t.photo || undefined} aria-label={t.label} style={{ ["--i" as string]: i }}>
            {t.node}
          </li>
        ))}
      </ul>
    </section>
  );
}

function BentoCard({ to, title, text, cta, className, children }: { to: string; title: string; text: string; cta: string; className: string; children: ReactNode }) {
  return (
    <Link to={to} className={`bento-card ${className}`}>
      <div className="bento-vignette" aria-hidden="true">
        {children}
      </div>
      <div className="bento-copy">
        <h3>{title}</h3>
        <p>{text}</p>
        <span className="bento-cta">
          {cta} <Icon name="arrowRight" />
        </span>
      </div>
    </Link>
  );
}

function Bento() {
  return (
    <section className="bento-section" aria-labelledby="bento-title">
      <div className="section-head">
        <h2 id="bento-title">
          Built to be <em className="serif">checked</em>
        </h2>
        <p>Three short pages explain what MOBIUS calculates, where each number comes from, and what is still missing.</p>
      </div>
      <div className="bento">
        <BentoCard to="/stages" className="bento-stages" title="Seven stages, one loop" text="Cradle to grave, from steel and battery cells to Indian scrapping, on the simulation's own chart." cta="Explore the stages">
          <div className="v-ribbon">
            {ribbon.map(({ v, b, total, name }) => (
              <div key={v.id} className="v-ribbon-row">
                <span>{name}</span>
                <span className="v-ribbon-track">
                  {STAGES.map((st) => (
                    <i key={st} style={{ flex: b.stages[st], ["--c" as string]: `var(--stage-${st})` }}>
                      {b.stages[st] / total >= 0.14 && pct(b.stages[st] / total, 0)}
                    </i>
                  ))}
                </span>
                <span className="num">{tonnes(total)} t</span>
              </div>
            ))}
            <div className="v-legend">
              {STAGES.map((st) => (
                <span key={st}>
                  <i style={{ ["--c" as string]: `var(--stage-${st})` }} />
                  {STAGE_LABEL[st]}
                </span>
              ))}
            </div>
          </div>
        </BentoCard>
        <BentoCard to="/provenance" className="bento-trace" title="Every number traced" text="What a source published, what the team interpreted and what the engine calculated, recorded as three states." cta="Follow one number">
          <ol className="v-trace">
            <li>
              <span className="v-trace-k">Published</span>
              <span className="v-trace-v num">
                {grid.base} <small>{grid.unit}</small>
              </span>
              <span className="v-trace-s">{grid.source?.publisher}</span>
            </li>
            <li>
              <span className="v-trace-k">Interpreted</span>
              <QualityBadges quality={grid.quality} />
            </li>
            <li>
              <span className="v-trace-k">Calculated</span>
              <span className="v-trace-v num">
                {tonnes(evGridUse)} <small>t CO2, Nexon.ev use</small>
              </span>
            </li>
          </ol>
        </BentoCard>
        <BentoCard to="/study" className="bento-study" title="Nexon petrol vs Nexon.ev" text="The first comparison MOBIUS calculates and validates, over 150,000 km." cta="See the study">
          <div className="v-pair">
            {PAIR.map((c) => (
              <img key={c.key} src={c.photo.tile} alt="" width={1200} height={675} />
            ))}
          </div>
        </BentoCard>
        <BentoCard to="/study#gaps" className="bento-gaps" title="Missing data stays missing" text={`${gaps.length} inputs for the Nexon pair have no source yet. The simulation blocks official runs until they do.`} cta="See what is open">
          <ul className="v-gaps">
            {gaps.slice(0, 3).map((g) => (
              <li key={g.code}>
                <span className="v-gap-label">{g.label}</span>
                <span className="v-gap-input">
                  <span>No source</span>
                  {g.unit && <small>{g.unit}</small>}
                </span>
                <span className="badge badge-source_required">
                  <i /> SOURCE REQUIRED
                </span>
              </li>
            ))}
          </ul>
        </BentoCard>
      </div>
    </section>
  );
}

export function Home() {
  useTitle("MOBIUS · India-specific vehicle life cycle assessment");
  return (
    <>
      <Hero />
      <Bento />
      <RunSteps />
      <LabelDeck />
      <Audiences />
      <Methods />
      <section className="closing">
        <h2>
          Ask the simulation when an EV is <em className="serif">cleaner</em>.
        </h2>
        <p>Pick the pair, set India-specific assumptions, and see how much of the answer rests on proxies or open gaps.</p>
        <Link className="btn btn-primary btn-lg" to="/app">
          Open the simulation <Icon name="arrowRight" />
        </Link>
      </section>
    </>
  );
}
