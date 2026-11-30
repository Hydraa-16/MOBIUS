# ADR 0003: NumPy matrix-solver fallback, gated and labelled

- **Status:** accepted
- **Date:** 2026-11-30
- **Deciders:** Track 2

## Context

The openLCA IPC integration is the largest schedule risk. The demo must still calculate live if it slips.

## Decision

If IPC is unstable by the Phase 1 gate (2 Dec, 11:00 PM), Track 2 switches primary execution to a NumPy solver on 3 Dec over the **same exported model**: technology matrix A, intervention matrix B, characterisation vector c, scaling s = A⁻¹f, impact h = c·B·s. IPC debugging continues in parallel.

The fallback must pass the same V1–V18 before any of its results are shown. Every result records its engine (`openlca-ipc` or `numpy-fallback`). CACHED mode is a demo safety net only, never a calculation path.

## Consequences

- The fallback never silently replaces openLCA.
- V6 (Desktop vs IPC) cannot pass on fallback results; the finale states which engine produced each number.
