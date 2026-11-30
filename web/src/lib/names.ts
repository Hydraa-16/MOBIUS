import type { Variant } from "../api/types";

/** Short display name used in every chart, legend and table: "Nexon petrol", "Nexon.ev". */
export function displayName(v: Pick<Variant, "model" | "powertrain_code">): string {
  if (v.powertrain_code === "BEV") return v.model;
  const fuel: Record<string, string> = {
    ICE_PETROL: "petrol",
    ICE_DIESEL: "diesel",
    CNG: "CNG",
    LPG: "LPG",
    FFV: "flex-fuel",
    HEV: "hybrid",
    PHEV: "plug-in hybrid",
    FCEV: "fuel cell",
  };
  return `${v.model} ${fuel[v.powertrain_code] ?? ""}`.trim();
}

export function namesById(variants: Variant[]): Record<string, string> {
  return Object.fromEntries(variants.map((v) => [v.id, displayName(v)]));
}
