import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { STAGES, type RunResult } from "../api/types";
import { StackedStages } from "../components/charts/StackedStages";
import { ModeBanner, QualityBadges, Stepper } from "../components/ui";
import { resolveSource } from "../context/DataContext";
import { InspectorProvider } from "../context/InspectorContext";
import { CachedSource } from "../data/source";

describe("ModeBanner (LIVE | CACHED | ILLUSTRATIVE)", () => {
  it.each([
    ["live", "LIVE"],
    ["cached", "CACHED"],
    ["illustrative", "ILLUSTRATIVE"],
  ] as const)("%s mode shows its word", (mode, word) => {
    render(<ModeBanner mode={mode} />);
    expect(screen.getByRole("status")).toHaveTextContent(word);
  });
  it("cached mode says no calculation is running", () => {
    render(<ModeBanner mode="cached" />);
    expect(screen.getByRole("status")).toHaveTextContent("No new calculation is running");
  });
});

describe("QualityBadges", () => {
  it("renders every derived label as a word, plus UNVERIFIED", () => {
    render(
      <QualityBadges
        quality={{
          source_type: "peer_reviewed",
          verification: "unverified",
          origin: "foreign_or_generic",
          transformation: "none",
          estimation_basis: "measured",
          publication_status: "draft",
        }}
      />,
    );
    expect(screen.getByText("PEER REVIEWED")).toBeInTheDocument();
    expect(screen.getByText("PROXY")).toBeInTheDocument();
    expect(screen.getByText("UNVERIFIED")).toBeInTheDocument();
  });
  it("a missing quality record reads SOURCE REQUIRED", () => {
    render(<QualityBadges quality={null} />);
    expect(screen.getByText("SOURCE REQUIRED")).toBeInTheDocument();
  });
});

describe("Stepper", () => {
  it("marks the current step and links only reachable ones", () => {
    render(
      <MemoryRouter>
        <Stepper
          current="parameters"
          maxReached={1}
          steps={[
            { key: "vehicle", label: "Vehicle", href: "/v" },
            { key: "parameters", label: "Parameters", href: "/p" },
            { key: "review", label: "Review", href: "/r" },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("Parameters").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("link", { name: "Vehicle" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Review" })).toBeNull();
  });
});

const fakeRun = (id: string, credit: number): RunResult => ({
  run_id: id,
  variant_id: id,
  snapshot_hash: "0".repeat(64),
  dataset_version: "t",
  engine: "illustrative-model",
  mode: "illustrative",
  illustrative: true,
  functional_unit: "vehicle_km",
  lifetime_km: 150_000,
  total_kg_co2e: 7000,
  stages: STAGES.map((stage) => ({ stage, kg_co2e: 1000 })),
  eol_credit_kg_co2e: credit,
  fixed_kg_co2e: 0,
  per_km_kg_co2e: 0,
  quality_shares: { by_field: {} as RunResult["quality_shares"]["by_field"], proxy: 0, adapted: 0, estimated: 0, user_assumption: 0 },
  inputs: [],
  scenario: {} as RunResult["scenario"],
  versions: {},
});

describe("StackedStages", () => {
  it("draws credits below zero, outside the total, and has a table twin", async () => {
    render(
      <InspectorProvider>
        <StackedStages series={[{ run: fakeRun("a", -800), name: "Car A" }]} />
      </InspectorProvider>,
    );
    expect(screen.getByLabelText(/Car A, end-of-life credits -800 kg, reported separately/)).toBeInTheDocument();
    expect(screen.getByText("7.0 t")).toBeInTheDocument();
    expect(screen.getByText("ILLUSTRATIVE")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Table" }));
    expect(screen.getByRole("row", { name: /EoL credits \(separate, not in total\) -800/ })).toBeInTheDocument();
  });
});

describe("data mode resolution and CACHED fallback", () => {
  it("falls back to CACHED when the API is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    const s = await resolveSource("auto");
    expect(s.mode).toBe("cached");
    vi.unstubAllGlobals();
  });

  it("uses LIVE when /health is ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "ok" }), { status: 200 })),
    );
    expect((await resolveSource("auto")).mode).toBe("live");
    vi.unstubAllGlobals();
  });

  it("CACHED refuses to calculate and replays stored runs", async () => {
    const index = { runs: [{ id: "r1", status: "succeeded" }], variants: [], comparisons: [] };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.endsWith("index.json")
          ? new Response(JSON.stringify(index))
          : url.endsWith("runs/r1.json")
            ? new Response(JSON.stringify({ run_id: "r1" }))
            : new Response("", { status: 404 }),
      ),
    );
    const c = new CachedSource();
    await expect(c.createRun()).rejects.toMatchObject({ code: "CACHED_READ_ONLY" });
    await expect(c.run("r1")).resolves.toMatchObject({ id: "r1" });
    await expect(c.result("r1")).resolves.toMatchObject({ run_id: "r1" });
    await expect(c.run("nope")).rejects.toMatchObject({ code: "CACHE_MISS" });
    vi.unstubAllGlobals();
  });

  it("an empty cache reports CACHE_EMPTY", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 404 })));
    await waitFor(() => expect(new CachedSource().segments()).rejects.toMatchObject({ code: "CACHE_EMPTY" }));
    vi.unstubAllGlobals();
  });
});
