import { Navigate, useParams } from "react-router-dom";
import { Page } from "../../components/AppShell";
import { ErrorState, Loading, Stepper } from "../../components/ui";
import { useAssessment } from "../../context/AssessmentContext";
import { useCatalog } from "../../context/CatalogContext";
import { ParametersStep } from "./ParametersStep";
import { ReviewStep } from "./ReviewStep";
import { SummaryPanel } from "./SummaryPanel";
import { VehicleStep } from "./VehicleStep";

export const STEPS = [
  { key: "vehicle", label: "Vehicle", href: "/app/assess/vehicle" },
  { key: "parameters", label: "Parameters", href: "/app/assess/parameters" },
  { key: "review", label: "Review & run", href: "/app/assess/review" },
  { key: "results", label: "Results", href: "/app/results" },
];

export function AssessLayout() {
  const { step = "vehicle" } = useParams();
  const { state } = useAssessment();
  const catalog = useCatalog();
  if (!STEPS.slice(0, 3).some((s) => s.key === step)) return <Navigate to="/app/assess/vehicle" replace />;
  const maxReached = state.runIds.length ? 3 : state.variantIds.length ? 2 : 0;
  if (step !== "vehicle" && state.variantIds.length === 0) return <Navigate to="/app/assess/vehicle" replace />;

  return (
    <Page
      title="Vehicle assessment"
      crumbs={[{ to: "/app", label: "Overview" }, { label: "Assess" }]}
      actions={<Stepper steps={STEPS} current={step} maxReached={maxReached} />}
    >
      {catalog.error ? (
        <ErrorState error={catalog.error} onRetry={catalog.reload} />
      ) : !catalog.data ? (
        <Loading label="Loading taxonomy and parameters" />
      ) : (
        <div className="split">
          <div className="stack-lg">
            {step === "vehicle" && <VehicleStep />}
            {step === "parameters" && <ParametersStep />}
            {step === "review" && <ReviewStep />}
          </div>
          <aside>
            <SummaryPanel />
          </aside>
        </div>
      )}
    </Page>
  );
}
