// Builds web/src/data/seedRecords.generated.json from the curated YAML in data/records.
// Values, units, locators and notes are copied as written by the curators; nothing is edited.
// Run: npm run records (it also runs before dev and build).
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const recordsDir = join(root, "data", "records");
const out = join(here, "..", "src", "data", "seedRecords.generated.json");
const SKIP = new Set(["sources.yaml", "licences.yaml", "_template.yaml"]);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return walk(p);
    return name.endsWith(".yaml") && !SKIP.has(name) ? [p] : [];
  });

const load = (p) => yaml.load(readFileSync(p, "utf8"), { schema: yaml.JSON_SCHEMA });
const sources = new Map((load(join(recordsDir, "sources.yaml")) ?? []).map((s) => [s.citation_key, s]));
const str = (v) => (v === null || v === undefined ? null : String(v).trim());

const records = walk(recordsDir)
  .map((file) => {
    const r = load(file);
    if (!r || !r.code) return null;
    const src = r.source ?? {};
    const reg = src.citation_key ? sources.get(src.citation_key) : undefined;
    return {
      code: r.code,
      name: str(r.name),
      group: r.group ?? relative(recordsDir, dirname(file)),
      stage: r.stage ?? null,
      value: r.value ?? null,
      unit: str(r.unit),
      boundary: r.boundary ?? null,
      geography: r.geography ?? null,
      period: str(r.reference_period ?? r.reference_year),
      source: {
        citation_key: src.citation_key ?? null,
        title: str(reg?.title),
        publisher: str(reg?.publisher),
        edition: str(reg?.edition),
        url: reg?.url ?? null,
        locator: str(src.locator),
        licence: src.licence ?? reg?.licence ?? null,
        sha256: src.document_sha256 ?? reg?.sha256 ?? null,
      },
      quality: r.quality
        ? {
            source_type: r.quality.source_type,
            verification: r.quality.verification,
            origin: r.quality.origin,
            transformation: r.quality.transformation,
            estimation_basis: r.quality.estimation_basis,
            publication_status: r.quality.publication_status,
          }
        : null,
      transformation_note: str(r.quality?.transformation_note),
      range: r.range && (r.range.low !== null || r.range.high !== null) ? { low: r.range.low ?? null, high: r.range.high ?? null } : null,
      alternatives: (r.alternatives ?? []).map((a) => ({ value: a.value ?? null, unit: str(a.unit), reason: str(a.reason) })),
      curated_by: str(r.curated_by),
      notes: str(r.notes),
      file: relative(root, file),
    };
  })
  .filter(Boolean)
  .sort((a, b) => a.group.localeCompare(b.group) || a.code.localeCompare(b.code));

// The source registry, so any screen can open a source by its citation key (Source Inspector).
const registry = [...sources.values()]
  .map((s) => ({ citation_key: s.citation_key, title: str(s.title), publisher: str(s.publisher), url: s.url ?? null }))
  .sort((a, b) => a.citation_key.localeCompare(b.citation_key));

writeFileSync(out, JSON.stringify({ dataset_version: "seed-v0.1", records, sources: registry }, null, 2) + "\n");
console.log(`seed records: ${records.length} written to ${relative(root, out)}`);
