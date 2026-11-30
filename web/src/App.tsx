import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import { api } from "./api/client";
import type { Health } from "./api/types";
import { ModeBanner } from "./components/ModeBanner";
import { Comparison } from "./pages/Comparison";
import { CuratorReview } from "./pages/CuratorReview";
import { ScenarioSetup } from "./pages/ScenarioSetup";

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  const mode = health?.status === "ok" ? "live" : "cached";

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">MOBIUS</span>
        <nav>
          <NavLink to="/">Scenario</NavLink>
          <NavLink to="/compare">Comparison</NavLink>
          <NavLink to="/curate">Curator</NavLink>
        </nav>
      </header>
      <ModeBanner mode={mode} />
      <main>
        <Routes>
          <Route path="/" element={<ScenarioSetup />} />
          <Route path="/compare" element={<Comparison />} />
          <Route path="/curate" element={<CuratorReview />} />
        </Routes>
      </main>
    </div>
  );
}
