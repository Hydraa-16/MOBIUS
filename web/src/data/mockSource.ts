import type {
  Comparison,
  Coverage,
  Health,
  ParameterDef,
  Run,
  RunCreate,
  RunResult,
  Scenario,
  Tornado,
  Variant,
} from "../api/types";
import { COVERAGE, PAIRS, PARAMETERS, POWERTRAINS, SEGMENTS, VARIANTS } from "./fixtures";
import { compare, computeResult, tornado } from "./model";
import { ApiError, type DataSource } from "./source";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Gaps that apply to the whole scenario rather than one variant. */
export function scenarioGaps(scenario: Scenario | undefined): Coverage["gaps"] {
  if (!scenario?.full_chain) return [];
  return [
    {
      code: "upstream_electricity",
      label: "Indian upstream factor for electricity",
      stage: "scenario",
      reason:
        "The full-chain scenario is not reported until an Indian upstream electricity factor is sourced, because it must apply to both vehicles at once.",
      assumable: false,
    },
  ];
}

/** ILLUSTRATIVE: in-browser fixtures and the illustrative model. Never ships in the finale. */
export class MockSource implements DataSource {
  readonly mode = "illustrative" as const;
  private runs = new Map<string, { run: Run; body: RunCreate; result?: RunResult }>();
  private seq = 0;
  private static KEY = "mobius.illustrative-runs.v1";

  constructor(private latencyMs = 250) {
    // Illustrative runs survive a reload within this tab only (sessionStorage).
    try {
      const raw = window.sessionStorage.getItem(MockSource.KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { seq: number; runs: [string, { run: Run; body: RunCreate; result?: RunResult }][] };
        this.seq = saved.seq;
        this.runs = new Map(saved.runs.filter(([, r]) => r.run.status === "succeeded" || r.run.status === "failed"));
      }
    } catch {
      /* storage unavailable or corrupt: start empty */
    }
  }

  private persist() {
    try {
      window.sessionStorage.setItem(MockSource.KEY, JSON.stringify({ seq: this.seq, runs: [...this.runs] }));
    } catch {
      /* ignore */
    }
  }

  async health(): Promise<Health> {
    return { status: "ok", version: "illustrative", database: false, engine: "illustrative-model", engine_reachable: true };
  }
  segments = async () => SEGMENTS;
  powertrains = async () => POWERTRAINS;
  pairs = async () => PAIRS;
  variants = async (sub?: string) => VARIANTS.filter((v) => !sub || v.subcategory_code === sub);
  parameters = async (): Promise<ParameterDef[]> => PARAMETERS;

  async coverage(variantId: string, scenario?: Scenario): Promise<Coverage> {
    const base = COVERAGE[variantId] ?? { variant_id: variantId, complete: true, gaps: [] };
    const filled = new Set(scenario?.user_assumptions ?? []);
    const gaps = [...base.gaps.filter((g) => !filled.has(g.code)), ...scenarioGaps(scenario)];
    return { variant_id: variantId, complete: gaps.length === 0, gaps };
  }

  private variant(id: string): Variant {
    const v = VARIANTS.find((x) => x.id === id);
    if (!v) throw new ApiError(404, "NOT_FOUND", `Variant ${id} not found.`);
    return v;
  }

  async createRun(body: RunCreate): Promise<Run> {
    const v = this.variant(body.variant_id);
    const cov = await this.coverage(v.id, body.scenario);
    if (!cov.complete)
      throw new ApiError(409, "SOURCE_REQUIRED", `${cov.gaps.length} input(s) still need a source or an explicit assumption.`);
    const id = `ill-${(++this.seq).toString().padStart(4, "0")}-${v.powertrain_code.toLowerCase()}`;
    const run: Run = {
      id,
      variant_id: v.id,
      status: "queued",
      snapshot_hash: "",
      dataset_version: v.dataset_version,
      engine: "illustrative-model",
      mode: "illustrative",
      created_at: new Date().toISOString(),
      finished_at: null,
      error: null,
    };
    this.runs.set(id, { run, body });
    void this.execute(id);
    return run;
  }

  private async execute(id: string) {
    const rec = this.runs.get(id)!;
    await wait(this.latencyMs);
    rec.run = { ...rec.run, status: "running" };
    await wait(this.latencyMs);
    try {
      rec.result = await computeResult(id, this.variant(rec.body.variant_id), rec.body.scenario);
      rec.run = { ...rec.run, status: "succeeded", snapshot_hash: rec.result.snapshot_hash, finished_at: new Date().toISOString() };
    } catch (e) {
      rec.run = {
        ...rec.run,
        status: "failed",
        finished_at: new Date().toISOString(),
        error: { code: "VALIDATION_ERROR", message: e instanceof Error ? e.message : String(e) },
      };
    }
    this.persist();
  }

  async run(id: string): Promise<Run> {
    const r = this.runs.get(id);
    if (!r) throw new ApiError(404, "NOT_FOUND", `Run ${id} not found. Illustrative runs live only in this browser tab.`);
    return r.run;
  }

  async result(id: string): Promise<RunResult> {
    const r = this.runs.get(id);
    if (!r?.result) throw new ApiError(404, "NOT_READY", `Run ${id} has no result yet.`);
    return r.result;
  }

  async compare(ids: [string, string]): Promise<Comparison> {
    const [a, b] = await Promise.all(ids.map((i) => this.result(i)));
    return compare({ result: a, variant: this.variant(a.variant_id) }, { result: b, variant: this.variant(b.variant_id) });
  }

  async tornado(ids: [string, string]): Promise<Tornado> {
    const results = await Promise.all(ids.map((i) => this.result(i)));
    const ev = results.find((r) => this.variant(r.variant_id).powertrain_code === "BEV");
    const ice = results.find((r) => r !== ev);
    if (!ev || !ice) throw new ApiError(422, "VALIDATION_ERROR", "Sensitivity needs one EV and one ICE run.");
    return tornado(this.variant(ev.variant_id), this.variant(ice.variant_id), ev.scenario);
  }
}
