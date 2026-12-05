"""Pinned request resolution, isolated engine execution and one PostgreSQL worker."""

import asyncio
import logging
import multiprocessing as mp
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass, field
from threading import Lock
from typing import Any, cast
from uuid import UUID

from fastapi import Request
from sqlalchemy import Connection, Engine, create_engine, text

from app import __version__
from app.calc.quality import quality_shares
from app.engine.base import STAGES
from app.engine_adapter import (
    Calculated,
    CalculationAdapter,
    CalculationError,
    ProductionAdapter,
)
from app.errors import MobiusError
from app.provenance.snapshot import snapshot_hash
from app.run_store import Claim, claim_next, fail, recover_stale, succeed
from app.schemas import RunResult, Scenario

log = logging.getLogger(__name__)


def _child_calculate(adapter: CalculationAdapter, snapshot: dict[str, Any], pipe: Any) -> None:
    try:
        pipe.send(("ok", adapter.calculate(snapshot)))
    except CalculationError as exc:
        pipe.send((exc.code, exc.message))
    except Exception as exc:
        pipe.send(("ENGINE_ERROR", f"Engine failed: {type(exc).__name__}"))
    finally:
        pipe.close()


def calculate_isolated(
    adapter: CalculationAdapter, snapshot: dict[str, Any], timeout_s: float
) -> Calculated:
    """Run adapter in a killable child. A timeout cannot later publish a result."""
    if timeout_s <= 0:
        raise ValueError("engine timeout must be positive")
    context = mp.get_context("spawn")
    parent, child = context.Pipe(duplex=False)
    process = context.Process(target=_child_calculate, args=(adapter, snapshot, child))
    process.start()
    child.close()
    try:
        if not parent.poll(timeout_s):
            raise CalculationError("ENGINE_TIMEOUT", "Engine execution timed out")
        code, value = parent.recv()
        if code != "ok":
            raise CalculationError(code, value)
        return cast(Calculated, value)
    except EOFError as exc:
        raise CalculationError("ENGINE_ERROR", "Engine process exited without a result") from exc
    finally:
        if process.is_alive():
            process.terminate()
        process.join(timeout=2)
        if process.is_alive():
            process.kill()
            process.join(timeout=2)
        parent.close()


def resolve_snapshot(
    db: Connection, variant_id: UUID, scenario: Scenario, adapter: CalculationAdapter
) -> tuple[UUID, dict[str, Any]]:
    row = (
        db.execute(
            text("""
            SELECT v.id, v.dataset_version_id, v.subcategory_code, v.powertrain_code,
                   v.model, v.variant, v.make, v.kerb_weight_kg,
                   s.functional_unit, d.label, d.status, d.is_synthetic,
                   ps.engine, ps.engine_version, ps.model_ref, ps.boundary,
                   ps.characterisation, ps.synthetic AS model_synthetic
            FROM mobius.vehicle_variant v
            JOIN mobius.subcategory s ON s.code = v.subcategory_code
            JOIN mobius.dataset_version d ON d.id = v.dataset_version_id
            LEFT JOIN mobius.vehicle_product_system ps ON ps.variant_id = v.id
            WHERE v.id = :id
        """),
            {"id": variant_id},
        )
        .mappings()
        .first()
    )
    if row is None:
        raise MobiusError("NOT_AVAILABLE", "Variant does not exist", 404)
    if row["label"] != scenario.dataset_version:
        raise MobiusError("VERSION_MISMATCH", "Scenario and variant versions differ", 409)
    synthetic = bool(row["is_synthetic"])
    if synthetic != adapter.synthetic or (not synthetic and row["status"] != "published"):
        raise MobiusError("SOURCE_REQUIRED", "Dataset is not eligible for this engine", 409)
    if row["model_ref"] is None:
        raise MobiusError("SOURCE_REQUIRED", "No validated product system is linked", 409)
    if row["engine"] != adapter.kind or row["engine_version"] != adapter.version:
        raise MobiusError("VERSION_MISMATCH", "Pinned engine identity or version unavailable", 409)
    if bool(row["model_synthetic"]) != synthetic:
        raise MobiusError("VERSION_MISMATCH", "Product-system provenance mismatch", 409)
    if scenario.full_chain:
        raise MobiusError("BOUNDARY_MISMATCH", "Full-chain factors are not available", 422)
    if scenario.battery_replacement:
        raise MobiusError("SOURCE_REQUIRED", "Battery replacement inventory is unavailable", 409)
    required = db.execute(
        text("""
            SELECT required_parameters FROM mobius.category_profile
            WHERE subcategory_code = :sub AND powertrain_code = :powertrain
        """),
        {"sub": row["subcategory_code"], "powertrain": row["powertrain_code"]},
    ).scalar_one_or_none()
    if required is None:
        raise MobiusError("SOURCE_REQUIRED", "Category parameter profile is missing", 409)
    param_rows = (
        db.execute(
            text("""
            SELECT p.code, p.description, p.unit_symbol, p.base_value,
                   p.low_value, p.high_value, p.source_id, p.locator,
                   s.citation_key, s.title, s.publisher, s.edition,
                   l.code AS licence_code
            FROM mobius.parameter p
            LEFT JOIN mobius.source s ON s.id = p.source_id
            LEFT JOIN mobius.licence l ON l.id = s.licence_id
            WHERE p.dataset_version_id = :version
        """),
            {"version": row["dataset_version_id"]},
        )
        .mappings()
        .all()
    )
    indexed = {item["code"]: item for item in param_rows}
    parameters = {code: float(item["base_value"]) for code, item in indexed.items()}
    unknown = set(scenario.overrides) - (set(indexed) | set(required))
    if unknown:
        raise MobiusError(
            "VALIDATION_ERROR", "Unknown parameter overrides", 422, {"codes": sorted(unknown)}
        )
    gaps = []
    for code in required:
        if code not in parameters and code not in scenario.user_assumptions:
            gaps.append(code)
    if gaps:
        raise MobiusError(
            "SOURCE_REQUIRED", "Required parameters are missing", 409, {"codes": sorted(gaps)}
        )
    for code, value in scenario.overrides.items():
        item = indexed.get(code)
        if item is not None:
            low, high = item["low_value"], item["high_value"]
            if (low is not None and value < low) or (high is not None and value > high):
                raise MobiusError(
                    "VALIDATION_ERROR", "Override outside source range", 422, {"code": code}
                )
        elif code not in scenario.user_assumptions:
            raise MobiusError(
                "SOURCE_REQUIRED", "Missing parameter needs user assumption", 409, {"code": code}
            )
        parameters[code] = value
    specs = (
        db.execute(
            text("""
            SELECT v.code, v.value, v.quality, v.source_id, v.locator,
                   s.citation_key, s.title, s.publisher, s.edition,
                   l.code AS licence_code
            FROM mobius.vehicle_specification v
            LEFT JOIN mobius.source s ON s.id = v.source_id
            LEFT JOIN mobius.licence l ON l.id = s.licence_id
            WHERE v.variant_id = :id
        """),
            {"id": variant_id},
        )
        .mappings()
        .all()
    )
    specifications = {item["code"]: float(item["value"]) for item in specs}
    if not specs:
        raise MobiusError("SOURCE_REQUIRED", "Vehicle specifications are missing", 409)
    if not synthetic and any(
        item["source_id"] is None
        or not item["locator"]
        or not isinstance(item["quality"], dict)
        or item["quality"].get("verification") != "verified"
        for item in specs
    ):
        raise MobiusError("SOURCE_REQUIRED", "Vehicle specifications need verified sources", 409)
    kerb = row["kerb_weight_kg"]
    composition_mass = db.execute(
        text("SELECT sum(mass_kg) FROM mobius.vehicle_composition WHERE variant_id = :id"),
        {"id": variant_id},
    ).scalar_one()
    if kerb is None or composition_mass is None or abs(composition_mass - kerb) > 0.03 * kerb:
        raise MobiusError("SOURCE_REQUIRED", "Vehicle composition fails mass balance", 409)
    if not synthetic:
        unlinked = db.execute(
            text(
                "SELECT count(*) FROM mobius.vehicle_composition "
                "WHERE variant_id = :id AND (source_id IS NULL OR locator IS NULL)"
            ),
            {"id": variant_id},
        ).scalar_one()
        if unlinked:
            raise MobiusError("SOURCE_REQUIRED", "Vehicle composition needs source links", 409)
    if scenario.grid_scenario != "constant" and "grid_decline_rate" not in parameters:
        raise MobiusError("SOURCE_REQUIRED", "Grid trajectory is not sourced", 409)
    source_refs = {
        code: {
            "id": str(item["source_id"]),
            "citation_key": item["citation_key"],
            "title": item["title"],
            "publisher": item["publisher"],
            "edition": item["edition"],
            "locator": item["locator"] or "",
            "licence_code": item["licence_code"],
        }
        for code, item in indexed.items()
        if item["source_id"] is not None
    }
    stage_spec_codes = {
        "materials": "materials_kg_co2e",
        "components": "components_kg_co2e",
        "assembly": "assembly_kg_co2e",
        "distribution": "distribution_kg_co2e",
        "maintenance": "maintenance_kg_per_km",
        "end_of_life": "eol_kg_co2e",
    }
    spec_index = {item["code"]: item for item in specs}
    spec_sources = {
        code: {
            "id": str(item["source_id"]),
            "citation_key": item["citation_key"],
            "title": item["title"],
            "publisher": item["publisher"],
            "edition": item["edition"],
            "locator": item["locator"] or "",
            "licence_code": item["licence_code"],
        }
        for code, item in spec_index.items()
        if item["source_id"] is not None
    }
    quality_by_stage = {
        stage: spec_index[code]["quality"]
        for stage, code in stage_spec_codes.items()
        if code in spec_index
    }
    parameter_defs = {
        code: {
            "low": item["low_value"],
            "high": item["high_value"],
            "label": item["description"],
            "unit": item["unit_symbol"],
            "source_id": str(item["source_id"]) if item["source_id"] else None,
            "locator": item["locator"],
        }
        for code, item in indexed.items()
    }
    snapshot = {
        "dataset_version_id": str(row["dataset_version_id"]),
        "dataset_version": row["label"],
        "variant_id": str(variant_id),
        "variant": {
            "powertrain_code": row["powertrain_code"],
            "subcategory_code": row["subcategory_code"],
            "functional_unit": row["functional_unit"],
            "model": row["model"],
            "variant": row["variant"],
        },
        "scenario": scenario.model_dump(mode="json"),
        "parameters": parameters,
        "specifications": specifications,
        "quality": quality_by_stage.get("assembly", specs[0]["quality"]),
        "quality_by_stage": quality_by_stage,
        "source_refs": source_refs,
        "spec_sources": spec_sources,
        "parameter_defs": parameter_defs,
        "model_ref": row["model_ref"],
        "boundary": row["boundary"],
        "characterisation": row["characterisation"],
        "synthetic": synthetic,
        "versions": {"mobius-api": __version__, "engine": adapter.version},
    }
    return row["dataset_version_id"], snapshot


def build_payload(claim: Claim, calculated: Calculated) -> dict[str, Any]:
    snapshot = claim.snapshot
    result = calculated.engine_result
    inputs = [
        {**item, "share_of_total": item["value"] / result.total_kg_co2e}
        for item in calculated.inputs
    ]
    shares = quality_shares(
        inputs, result.total_kg_co2e, set(snapshot["scenario"]["user_assumptions"])
    )
    payload = RunResult.model_validate(
        {
            "run_id": claim.id,
            "variant_id": snapshot["variant_id"],
            "snapshot_hash": snapshot_hash(snapshot),
            "dataset_version": snapshot["dataset_version"],
            "engine": result.engine,
            "mode": "live",
            "illustrative": snapshot["synthetic"],
            "functional_unit": snapshot["variant"]["functional_unit"],
            "lifetime_km": snapshot["scenario"]["lifetime_km"],
            "total_kg_co2e": result.total_kg_co2e,
            "stages": [{"stage": stage, "kg_co2e": result.stages[stage]} for stage in STAGES],
            "eol_credit_kg_co2e": result.eol_credit_kg_co2e,
            "fixed_kg_co2e": calculated.fixed_kg_co2e,
            "per_km_kg_co2e": calculated.per_km_kg_co2e,
            "quality_shares": shares,
            "inputs": inputs,
            "scenario": snapshot["scenario"],
            "versions": snapshot["versions"],
        }
    ).model_dump(mode="json")
    payload["annual_use_kg_co2e"] = calculated.annual_use_kg_co2e
    return payload


@dataclass
class ExecutionService:
    engine: Engine
    adapter: CalculationAdapter
    timeout_s: float = 120
    poll_s: float = 0.1
    calculation_lock: Lock = field(default_factory=Lock)

    @classmethod
    def production(cls, database_url: str, timeout_s: float = 120) -> "ExecutionService":
        return cls(create_engine(database_url, pool_pre_ping=True), ProductionAdapter(), timeout_s)

    @contextmanager
    def db(self) -> Iterator[Connection]:
        with self.engine.connect() as connection:
            yield connection

    def process_once(self) -> bool:
        with self.calculation_lock:
            return self._process_once_locked()

    def _process_once_locked(self) -> bool:
        with self.engine.begin() as db:
            recover_stale(db)
            claim = claim_next(db, self.timeout_s + 10)
        if claim is None:
            return False
        log.info(
            "run claimed id=%s attempt=%s hash=%s engine=%s",
            claim.id,
            claim.attempt,
            snapshot_hash(claim.snapshot),
            self.adapter.kind,
        )
        try:
            if claim.snapshot["versions"]["engine"] != self.adapter.version:
                raise CalculationError("VERSION_MISMATCH", "Pinned engine version unavailable")
            calculated = calculate_isolated(self.adapter, claim.snapshot, self.timeout_s)
            payload = build_payload(claim, calculated)
            with self.engine.begin() as db:
                succeed(db, claim, calculated.engine_result, payload["quality_shares"], payload)
            log.info("run succeeded id=%s", claim.id)
        except CalculationError as exc:
            with self.engine.begin() as db:
                fail(db, claim, exc.code, exc.message)
            log.warning("run failed id=%s code=%s", claim.id, exc.code)
        except Exception:
            with self.engine.begin() as db:
                fail(db, claim, "ENGINE_ERROR", "Calculation or persistence failed")
            log.exception("run failed id=%s code=ENGINE_ERROR", claim.id)
        return True

    async def loop(self, stop: asyncio.Event) -> None:
        while not stop.is_set():
            try:
                worked = await asyncio.to_thread(self.process_once)
                if not worked:
                    await asyncio.wait_for(stop.wait(), timeout=self.poll_s)
            except TimeoutError:
                continue
            except Exception:
                log.exception("worker polling failed")
                await asyncio.sleep(self.poll_s)


def get_execution(request: Request) -> ExecutionService:
    return cast(ExecutionService, request.app.state.execution)
