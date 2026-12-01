import { Link } from "react-router-dom";
import { Page } from "../components/AppShell";
import { Icon } from "../components/Icon";
import { Panel } from "../components/ui";

const CONTENT = [
  { number: "01", title: "Run snapshot", text: "The vehicle pair, scenario, functional unit, dataset version and assumptions used for a calculation." },
  { number: "02", title: "Evidence trail", text: "Sources, quality labels, open data gaps and the records that shape each result." },
  { number: "03", title: "Results and sensitivity", text: "Lifecycle stage contributions, comparison ranges and the inputs that matter most." },
];

export function Reports() {
  return (
    <Page title="Reports" crumbs={[{ to: "/app", label: "Simulation" }, { label: "Reports" }]}>
      <section className="report-intro glass">
        <div className="report-intro-copy">
          <span className="eyebrow"><span className="status-dot" /> IN DEVELOPMENT</span>
          <h2>Take a comparison with its evidence.</h2>
          <p>Downloadable reports are planned. They will keep the calculation and its data trail together, so readers can see where a result came from and what still needs review.</p>
          <div className="row report-actions">
            <Link className="btn btn-primary" to="/app"><Icon name="play" /> Open simulation</Link>
            <Link className="btn btn-glass" to="/app/methodology">Read methodology <Icon name="arrowRight" /></Link>
          </div>
        </div>
        <div className="report-preview" aria-hidden="true">
          <div className="report-preview-head"><span className="report-mark">M</span><span>COMPARISON REPORT</span><span className="report-line" /></div>
          <strong>Vehicle life cycle<br />assessment</strong>
          <div className="report-chart"><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="report-preview-foot"><span>Evidence-linked</span><span>India-specific</span></div>
        </div>
      </section>
      <Panel title="What a report is designed to include" sub="A useful result needs its context and evidence, not just a headline number." className="report-content-panel">
        <div className="report-outline">
          {CONTENT.map((item) => <article className="report-outline-item" key={item.number}>
            <span>{item.number}</span><div><h3>{item.title}</h3><p>{item.text}</p></div>
          </article>)}
        </div>
      </Panel>
    </Page>
  );
}
