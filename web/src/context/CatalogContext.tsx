import { createContext, useContext, type ReactNode } from "react";
import type { Pair, ParameterDef, Powertrain, Segment, Variant } from "../api/types";
import { useAsync, type AsyncState } from "../lib/useAsync";
import { useData } from "./DataContext";

export interface Catalog {
  segments: Segment[];
  powertrains: Powertrain[];
  pairs: Pair[];
  variants: Variant[];
  parameters: ParameterDef[];
  /** Sections that failed to load (e.g. endpoint not implemented on LIVE yet). */
  missing: string[];
}

const Ctx = createContext<AsyncState<Catalog> | null>(null);

async function settle<T>(p: Promise<T>, fallback: T, name: string, missing: string[]): Promise<T> {
  try {
    return await p;
  } catch {
    missing.push(name);
    return fallback;
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { source } = useData();
  const state = useAsync<Catalog>(async () => {
    if (!source) throw new Error("Data source not ready");
    const missing: string[] = [];
    const [segments, powertrains, pairs, variants] = await Promise.all([
      source.segments(),
      source.powertrains(),
      source.pairs(),
      settle(source.variants(), [] as Variant[], "variants", missing),
    ]);
    const version = variants.length > 0 && variants.every((v) => v.dataset_version === variants[0].dataset_version)
      ? variants[0].dataset_version
      : undefined;
    const parameters = await settle(source.parameters(version), [] as ParameterDef[], "parameters", missing);
    return { segments, powertrains, pairs, variants, parameters, missing };
  }, [source]);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export function useCatalog(): AsyncState<Catalog> {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCatalog outside CatalogProvider");
  return v;
}

