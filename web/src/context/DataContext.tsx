import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { DataMode } from "../api/types";
import { MockSource } from "../data/mockSource";
import { CachedSource, LiveSource, type DataSource } from "../data/source";

type Requested = DataMode | "auto";

interface DataState {
  source: DataSource | null;
  mode: DataMode | null;
  reason: string | null;
}

const Ctx = createContext<DataState>({ source: null, mode: null, reason: null });

export function requestedMode(): Requested {
  const env = (import.meta.env.VITE_DATA_MODE as string | undefined) ?? "auto";
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search).get("data");
    if (q === "illustrative" || q === "live" || q === "cached") return q;
  }
  if (env === "mock" || env === "illustrative") return "illustrative";
  if (env === "live" || env === "cached") return env;
  return "auto";
}

/** LIVE when the API is healthy, otherwise CACHED. ILLUSTRATIVE only when asked for explicitly. */
export async function resolveSource(req: Requested): Promise<DataState> {
  if (req === "illustrative") return { source: new MockSource(), mode: "illustrative", reason: "Requested" };
  if (req === "cached") return { source: new CachedSource(), mode: "cached", reason: "Requested" };
  const live = new LiveSource();
  try {
    const h = await live.health();
    if (req === "live" || h.status === "ok") return { source: live, mode: "live", reason: null };
    return { source: new CachedSource(), mode: "cached", reason: "API is degraded (database or engine unreachable)." };
  } catch {
    if (req === "live") return { source: live, mode: "live", reason: "API unreachable" };
    return { source: new CachedSource(), mode: "cached", reason: "API unreachable; replaying cached runs." };
  }
}

export function DataProvider({ children, source }: { children: ReactNode; source?: DataSource }) {
  const [state, setState] = useState<DataState>(
    source ? { source, mode: source.mode, reason: null } : { source: null, mode: null, reason: null },
  );
  useEffect(() => {
    if (source) return;
    let alive = true;
    void resolveSource(requestedMode()).then((s) => alive && setState(s));
    return () => {
      alive = false;
    };
  }, [source]);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export function useData(): DataState {
  return useContext(Ctx);
}

export function useSource(): DataSource {
  const { source } = useContext(Ctx);
  if (!source) throw new Error("Data source not ready");
  return source;
}
