import { useNavigate } from "react-router-dom";
import { useAssessment } from "../context/AssessmentContext";
import { useData } from "../context/DataContext";
import { EXAMPLES } from "../data/examples";
import { Icon } from "./Icon";

/** ILLUSTRATIVE-mode shortcut: load a named example and jump to review. Hidden in LIVE/CACHED. */
export function ExamplePicker({ compact = false }: { compact?: boolean }) {
  const { mode } = useData();
  const { loadExample } = useAssessment();
  const nav = useNavigate();
  if (mode !== "illustrative") return null;
  return (
    <div className={compact ? "row" : "card card-tight row row-between"}>
      {!compact && (
        <div className="stack" style={{ gap: 2 }}>
          <strong style={{ fontSize: "var(--fs-sm)" }}>Load an example</strong>
          <span className="subtle" style={{ fontSize: "var(--fs-xs)" }}>
            {EXAMPLES[0].description}
          </span>
        </div>
      )}
      {EXAMPLES.map((e) => (
        <button
          key={e.id}
          className="btn btn-secondary btn-sm"
          onClick={() => {
            loadExample(e);
            nav("/app/assess/review");
          }}
        >
          <Icon name="play" /> {e.label}
        </button>
      ))}
    </div>
  );
}
