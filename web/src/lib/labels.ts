import type { FunctionalUnit, GridScenario, PairStatus, Stage } from "../api/types";

export const STAGE_LABEL: Record<Stage, string> = {
  materials: "Materials",
  components: "Components & battery",
  assembly: "Assembly",
  distribution: "Distribution",
  use: "Use",
  maintenance: "Maintenance",
  end_of_life: "End of life",
};

export const FU_LABEL: Record<FunctionalUnit, string> = {
  vehicle_km: "vehicle-km",
  passenger_km: "passenger-km",
  tonne_km: "tonne-km",
};

export const PAIR_STATUS_LABEL: Record<PairStatus, string> = {
  planned_mvp: "Planned MVP",
  stretch_goal: "Stretch goal",
  data_pending: "Data pending",
};

export const GRID_LABEL: Record<GridScenario, string> = {
  constant: "Constant",
  switch_to_renewables: "Switch to renewables",
  high_ambition: "High ambition",
  user_defined: "User-defined",
};

export const POWERTRAIN_SHORT: Record<string, string> = {
  ICE_PETROL: "Petrol",
  ICE_DIESEL: "Diesel",
  CNG: "CNG",
  LPG: "LPG",
  FFV: "Flex-fuel",
  HEV: "Hybrid",
  PHEV: "Plug-in hybrid",
  BEV: "Battery electric",
  FCEV: "Fuel cell",
};

export function isElectric(powertrain: string): boolean {
  return powertrain === "BEV";
}
