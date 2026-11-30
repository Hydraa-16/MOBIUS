// Mirrors app/routers/*.py. Keep in sync with docs/api-contract.md (frozen 30 Nov 2026).
export type Tier = "A" | "B" | "C";
export type FunctionalUnit = "vehicle_km" | "passenger_km" | "tonne_km";
export type Mode = "live" | "cached";
export type EngineKind = "openlca-ipc" | "numpy-fallback";

export interface Health {
  status: "ok" | "degraded";
  version: string;
  database: boolean;
  engine: EngineKind;
  engine_reachable: boolean;
}

export interface Subcategory {
  code: string;
  name: string;
  functional_unit: FunctionalUnit;
}

export interface Segment {
  code: string;
  name: string;
  regulatory_codes: string[];
  tier: Tier;
  subcategories: Subcategory[];
}

export interface Powertrain {
  code: string;
  name: string;
}

export interface Pair {
  subcategory_code: string;
  powertrain_code: string;
  tier: Tier;
  status: "planned_mvp" | "stretch_goal" | "data_pending";
}

export interface ApiErrorBody {
  error: { code: string; message: string; details: Record<string, unknown> };
}
