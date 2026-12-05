import { Link } from "react-router-dom";
import { Icon } from "../../components/Icon";
import { QualityBadges } from "../../components/ui";
import { tonnes } from "../../lib/format";
import { FIELD_LABEL, VALUE_LABEL } from "../../lib/quality";
import { evGridUse, grid, scenario, useTitle } from "./data";
import { NextPage, PageHero } from "./SiteLayout";
import { IconChip } from "./tiles";

export function Provenance() {
  useTitle("Provenance · MOBIUS");
  const q = grid.quality;
  return (
    <>
      <PageHero title="One number, traced end to end">
        What a source published, what the team interpreted, and what the engine calculated are three recorded states. Here is the grid factor that drives the EV use stage.
      </PageHero>
      <section className="story-body">
        <ol className="trace-flow">
          <li className="story-card">
            <div className="trace-head">
              <IconChip name="external" />
              <h2>Published</h2>
            </div>
            <span className="tile-figure num">
              {grid.base} <small>{grid.unit}</small>
            </span>
            <dl className="kv">
              <dt>Source</dt>
              <dd>
                {grid.source?.publisher}, {grid.source?.edition}
              </dd>
              <dt>Locator</dt>
              <dd>{grid.source?.locator}</dd>
              <dt>Licence</dt>
              <dd className="mono">{grid.source?.licence_code}</dd>
            </dl>
          </li>
          <li className="story-card">
            <div className="trace-head">
              <IconChip name="shield" />
              <h2>Interpreted</h2>
            </div>
            <QualityBadges quality={q} />
            <dl className="kv">
              {q &&
                (Object.keys(FIELD_LABEL) as (keyof typeof q)[]).map((k) => (
                  <div key={k} style={{ display: "contents" }}>
                    <dt>{FIELD_LABEL[k]}</dt>
                    <dd>{VALUE_LABEL[q[k]]}</dd>
                  </div>
                ))}
            </dl>
          </li>
          <li className="story-card">
            <div className="trace-head">
              <IconChip name="hash" />
              <h2>Calculated</h2>
            </div>
            <span className="tile-figure num">
              {tonnes(evGridUse)} <small>t CO2 over {scenario.lifetime_km.toLocaleString("en-US")} km</small>
            </span>
            <pre className="equations">{`EF_grid(y) in equation (2)
× wall-to-wheel energy (η_chg, λ_T&D)
= Nexon.ev charging electricity`}</pre>
            <span className="small ink-3">Illustrative run. Every run is a hashed snapshot that reproduces in openLCA Desktop.</span>
          </li>
        </ol>
        <p className="story-aside">
          Every other input in the <Link to="/app/database">database <Icon name="arrowRight" /></Link> carries the same record.
        </p>
      </section>
      <NextPage current="/provenance" />
    </>
  );
}
