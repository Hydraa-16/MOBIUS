// Linked stage lens: hovering or focusing a stage anywhere lights it in every chart and table.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Stage } from "../api/types";

interface Lens {
  stage: Stage | null;
  setStage(s: Stage | null): void;
}

const Ctx = createContext<Lens>({ stage: null, setStage: () => {} });

export function StageLensProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<Stage | null>(null);
  const v = useMemo(() => ({ stage, setStage }), [stage]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export const useStageLens = () => useContext(Ctx);

/** Props that put the lens on an element: hover and keyboard focus both drive it. */
export function lensProps(stage: Stage, setStage: (s: Stage | null) => void) {
  return {
    onMouseEnter: () => setStage(stage),
    onMouseLeave: () => setStage(null),
    onFocus: () => setStage(stage),
    onBlur: () => setStage(null),
  };
}
