import type { Comparison, RunResult, Tornado, Variant } from "../../api/types";
import { useCatalog } from "../../context/CatalogContext";
import { useSource } from "../../context/DataContext";
import { useAsync } from "../../lib/useAsync";

export interface RunBundle {
  results: RunResult[];
  variants: Variant[];
  names: Record<string, string>;
  colors: Record<string, string>;
  comparison: Comparison | null;
  tornado: Tornado | null;
}

export const SERIES_COLOR = { ICE: "var(--series-ice)", BEV: "var(--series-ev)" };

/** Load results for the runs, plus comparison and sensitivity when there is an EV/ICE pair. */
export function useRunBundle(runIds: string[]) {
  const source = useSource();
  const catalog = useCatalog();
  return useAsync<RunBundle>(async () => {
    const results = await Promise.all(runIds.map((id) => source.result(id)));
    const all = catalog.data?.variants ?? (await source.variants());
    // Petrol first, EV second: the reading order of every chart.
    results.sort((a, b) => (all.find((v) => v.id === a.variant_id)?.powertrain_code === "BEV" ? 1 : 0) - (all.find((v) => v.id === b.variant_id)?.powertrain_code === "BEV" ? 1 : 0));
    const variants = results.map((r) => all.find((v) => v.id === r.variant_id)!).filter(Boolean);
    const names = Object.fromEntries(variants.map((v) => [v.id, `${v.model}${v.powertrain_code === "BEV" ? "" : " petrol"}`]));
    const colors = Object.fromEntries(variants.map((v) => [v.id, v.powertrain_code === "BEV" ? SERIES_COLOR.BEV : SERIES_COLOR.ICE]));
    const pair = results.length === 2 && new Set(variants.map((v) => v.powertrain_code === "BEV")).size === 2;
    const ids = results.map((r) => r.run_id) as [string, string];
    const [comparison, tornado] = pair
      ? await Promise.all([source.compare(ids).catch(() => null), source.tornado(ids).catch(() => null)])
      : [null, null];
    return { results, variants, names, colors, comparison, tornado };
  }, [source, runIds.join(","), catalog.data]);
}
