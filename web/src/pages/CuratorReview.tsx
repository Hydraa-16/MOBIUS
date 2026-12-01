import { Link } from "react-router-dom";
import { Page } from "../components/AppShell";
import { Icon } from "../components/Icon";
import { Panel } from "../components/ui";

const STEPS = [
  { n: "1", title: "Attach the primary source", text: "Add the publication and the exact page, table or dataset location for each value." },
  { n: "2", title: "Record how the value was handled", text: "Keep units, ranges and any estimate or adaptation visible alongside the source." },
  { n: "3", title: "Independent review", text: "A second reviewer checks the primary source before a record can be marked verified." },
];

export function CuratorReview() {
  return (
    <Page title="Data review" crumbs={[{ to: "/app", label: "Simulation" }, { label: "Data review" }]}>
      <section className="review-intro glass">
        <div className="review-symbol"><Icon name="curator" /></div>
        <div>
          <span className="eyebrow"><span className="review-dot" /> REVIEW WORKFLOW NOT AVAILABLE YET</span>
          <h2>Evidence should be checked before it is trusted.</h2>
          <p>This page does not have a live review queue yet. Records marked unverified remain clearly labelled until a second reviewer checks the primary source.</p>
          <div className="row review-actions">
            <Link className="btn btn-primary" to="/app/database"><Icon name="database" /> Browse dataset</Link>
            <Link className="btn btn-glass" to="/app/methodology">Review the method <Icon name="arrowRight" /></Link>
          </div>
        </div>
      </section>
      <Panel title="How a record reaches verified status" sub="The review standard keeps a value connected to the evidence behind it." className="review-panel">
        <div className="review-steps">
          {STEPS.map((step) => <article key={step.n} className="review-step">
            <span className="review-step-number">{step.n}</span><div><h3>{step.title}</h3><p>{step.text}</p></div>
          </article>)}
        </div>
      </Panel>
    </Page>
  );
}
