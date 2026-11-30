import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { AssessmentProvider } from "./context/AssessmentContext";
import { CatalogProvider } from "./context/CatalogContext";
import { DataProvider } from "./context/DataContext";
import { InspectorProvider } from "./context/InspectorContext";
import type { DataSource } from "./data/source";
import { AssessLayout } from "./pages/assess/AssessLayout";
import { Compare } from "./pages/Compare";
import { CuratorReview } from "./pages/CuratorReview";
import { Database } from "./pages/Database";
import { Home } from "./pages/Home";
import { Methodology } from "./pages/Methodology";
import { Overview } from "./pages/Overview";
import { Reports } from "./pages/Reports";
import { ResultsPage } from "./pages/results/ResultsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Overview />} />
        <Route path="assess" element={<Navigate to="/app/assess/vehicle" replace />} />
        <Route path="assess/:step" element={<AssessLayout />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="compare" element={<Compare />} />
        <Route path="database" element={<Database />} />
        <Route path="methodology" element={<Methodology />} />
        <Route path="reports" element={<Reports />} />
        <Route path="curate" element={<CuratorReview />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App({ source }: { source?: DataSource }) {
  return (
    <DataProvider source={source}>
      <CatalogProvider>
        <AssessmentProvider>
          <InspectorProvider>
            <AppRoutes />
          </InspectorProvider>
        </AssessmentProvider>
      </CatalogProvider>
    </DataProvider>
  );
}
