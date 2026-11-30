import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Loading } from "./components/ui";
import { AppShell } from "./components/AppShell";
import { AssessmentProvider } from "./context/AssessmentContext";
import { CatalogProvider } from "./context/CatalogContext";
import { DataProvider } from "./context/DataContext";
import { InspectorProvider } from "./context/InspectorContext";
import type { DataSource } from "./data/source";
import { Home } from "./pages/Home";

const AssessLayout = lazy(() => import("./pages/assess/AssessLayout").then((m) => ({ default: m.AssessLayout })));
const Compare = lazy(() => import("./pages/Compare").then((m) => ({ default: m.Compare })));
const CuratorReview = lazy(() => import("./pages/CuratorReview").then((m) => ({ default: m.CuratorReview })));
const Database = lazy(() => import("./pages/Database").then((m) => ({ default: m.Database })));
const Methodology = lazy(() => import("./pages/Methodology").then((m) => ({ default: m.Methodology })));
const Overview = lazy(() => import("./pages/Overview").then((m) => ({ default: m.Overview })));
const Reports = lazy(() => import("./pages/Reports").then((m) => ({ default: m.Reports })));
const ResultsPage = lazy(() => import("./pages/results/ResultsPage").then((m) => ({ default: m.ResultsPage })));
const DevGallery = lazy(() => import("./pages/DevGallery").then((m) => ({ default: m.DevGallery })));
const NotFound = lazy(() => import("./pages/NotFound").then((m) => ({ default: m.NotFound })));

export function AppRoutes() {
  return (
    <Suspense fallback={<Loading />}>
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
        {import.meta.env.DEV && <Route path="dev" element={<DevGallery />} />}
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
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
