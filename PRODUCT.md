# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: policy and research analysts (MHI policy teams, ICAT curators, researchers), working at a desk in long sessions. Their job is to test how India-specific assumptions (grid factor, real-world efficiency, battery production, lifetime) change a vehicle lifecycle comparison, and to judge how much of each result rests on proxy or estimated data.

Secondary: OEM and supplier ESG teams looking for stage and material hotspots; finale judges watching a live demonstration (Techfest 2026-27, Challenge 2, 16–18 Dec 2026).

## Product Purpose

MOBIUS is a provenance-first, India-specific automotive life cycle assessment database and assessment platform. Every source-derived input traces to its source page, licence, dataset version and quality fields; every calculated result links to its full input set and a hashed run snapshot. Success: an analyst can answer "under which India-specific assumptions is an EV cleaner, and how sure are we?" for the Tata Nexon petrol vs Nexon.ev pair, and can open any number at its source.

## Positioning

MOBIUS does not claim a new Indian LCA model (the ITF tool and Abdul-Manan et al. 2022 exist). Its claim is the data layer: six independent quality and provenance fields shown as eight labels, boundary tags that block mismatched factors, licence-aware ingestion, immutable dataset versions and run snapshots on an unmodified openLCA engine, and a dashboard that reports how much of every result rests on PROXY, ADAPTED or ESTIMATED inputs.

## Operating Context

- The analyst asks "what if?": picks vehicles (6 segments × 9 powertrains, valid pairs only), adjusts sourced parameters within their ranges, fills open gaps with labelled assumptions for exploratory runs, runs, then reads stage contributions, sensitivity (tornado), breakeven and the quality banner.
- The curator decides which data is trustworthy enough to publish (Track 5's review and version-diff workflow).
- The Source Inspector opens any figure at its source without leaving the result.
- Runs are LIVE (engine), CACHED (replayed verified snapshots, offline demo) or ILLUSTRATIVE (in-browser development data, never quoted).

## Capabilities and Constraints

- Climate change only (GWP100, IPCC AR6); cradle-to-grave, seven stages; EoL credits reported separately, below zero, never netted.
- Tier A (Nexon petrol vs Nexon.ev) is the only calculable pair this build; Tier B scooter is a gated stretch goal; Tier C shows "framework ready, data pending".
- No lifecycle total, saving or percentage is quoted until a run on pinned inputs passes V1–V18. Ranges appear only when the model produces them.
- Comparisons only within one functional unit, lifetime, boundary and dataset version.
- Must run fully offline for the finale (bundled fonts, local stack, CACHED mode).
- Stack: React 18 + TypeScript + Vite, hand-built SVG charts; FastAPI backend; contract in docs/api-contract.md.

## Brand Commitments

- Name MOBIUS; tagline "Trace · Assess · Compare · Decide".
- The ribbon mark (matte dark loop, `web/public/brand/`) is fixed.
- Brand colours are fixed: Forest #0E1F17, Deep Sage #2E5E45, Moss #8DAF8F, Sand #EDEBE3, Charcoal #1A1A1A, Pale Moss #C6D8B8.
- User-pinned visual direction (30 Nov 2026): "darkish greenish tinted frosted glass", "really nice good dashboard for simulation with nice design elements".
- Balance re-pinned by the user (1 Dec 2026): "not fully green … majorly blackish/whitish with some tinted green". Green is a tint, never the ground.
- Palette and structure re-pinned (1 Dec 2026), with the AutoUltimate and Signalry dashboards as references: a **light** theme by default (whitish panels, near-black type and controls, green as the single accent), dark kept as a toggle; the setup is divided into **separate tabs**, one decision per screen (re-pinned again the same day: "more devided into different tabs").

## Evidence on Hand

- Round 1 methodology document (docs/methodology.md) with sourced parameter values (CEA V22.0 grid factor 0.675, T&D 17.63%, Autocar 7.67–7.9 km/kWh, IPCC 2006 defaults, PPAC density range, Kim et al. 2016 battery PROXY, Nexon.ev owner's manual).
- Real open data gaps: petrol kerb weight, refrigerant charge, petrol real-world ratio, charging efficiency, Indian upstream electricity factor.
- No engine results exist yet. All displayed results are ILLUSTRATIVE and must be labelled. No customers, testimonials or benchmarks exist; none may be invented.

## Product Principles

1. Every number carries its provenance: source, dataset version, run, quality share.
2. Conditional, not verdict: results are framed by their assumptions and sensitivities.
3. Exploratory is never confused with official: assumptions and stale states are visible.
4. One validated comparison beats many partial ones.
5. Honest gaps: missing data is shown as missing, with what it would take to fill it.

## Accessibility & Inclusion

WCAG 2.1 AA: colour never the only carrier of meaning, table twins for charts, keyboard access to every figure, reduced-motion support, ≥4.5:1 body text contrast on glass surfaces.
