import { lazy, Suspense, type ComponentType } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AmbientField } from "./components/AmbientField";
import { AppShell } from "./components/AppShell";
import { Loading } from "./components/ui";
import { AssessmentProvider } from "./context/AssessmentContext";
import { CatalogProvider } from "./context/CatalogContext";
import { DataProvider } from "./context/DataContext";
import { InspectorProvider } from "./context/InspectorContext";
import type { DataSource } from "./data/source";

const page = <T extends string>(load: () => Promise<Record<T, ComponentType>>, name: T) =>
  lazy(() => load().then((m) => ({ default: m[name] })));

const Home = page(() => import("./pages/Home"), "Home");
const SiteLayout = page(() => import("./pages/site/SiteLayout"), "SiteLayout");
const Stages = page(() => import("./pages/site/Stages"), "Stages");
const Provenance = page(() => import("./pages/site/Provenance"), "Provenance");
const Study = page(() => import("./pages/site/Study"), "Study");
const Cockpit = page(() => import("./pages/cockpit/Cockpit"), "Cockpit");
const Database = page(() => import("./pages/Database"), "Database");
const Methodology = page(() => import("./pages/Methodology"), "Methodology");
const Reports = page(() => import("./pages/Reports"), "Reports");
const CuratorReview = page(() => import("./pages/CuratorReview"), "CuratorReview");
const NotFound = page(() => import("./pages/NotFound"), "NotFound");
const DevGallery = page(() => import("./pages/DevGallery"), "DevGallery");

export function AppRoutes() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/stages" element={<Stages />} />
          <Route path="/provenance" element={<Provenance />} />
          <Route path="/study" element={<Study />} />
        </Route>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Cockpit />} />
          {/* Earlier wizard and results URLs land in the cockpit. */}
          <Route path="assess/*" element={<Navigate to="/app" replace />} />
          <Route path="results" element={<Navigate to="/app?step=results" replace />} />
          <Route path="compare" element={<Navigate to="/app?step=results&tab=sensitivity" replace />} />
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
            <AmbientField />
            <AppRoutes />
          </InspectorProvider>
        </AssessmentProvider>
      </CatalogProvider>
    </DataProvider>
  );
}
