"""Read-only, database-backed Track 3 catalogue and coverage API."""

from collections.abc import Iterator
from contextlib import contextmanager
from typing import Annotated, Any
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import Connection, create_engine, text
from sqlalchemy.exc import SQLAlchemyError

from app.config import get_settings
from app.errors import MobiusError
from app.execution import ExecutionService, get_execution, resolve_snapshot
from app.run_store import enqueue
from app.schemas import RunCreate

router = APIRouter(tags=["catalogue"])


@contextmanager
def database() -> Iterator[Connection]:
    engine = create_engine(get_settings().database_url, pool_pre_ping=True)
    try:
        try:
            with engine.connect() as connection:
                yield connection
        except SQLAlchemyError as exc:
            raise MobiusError("DATABASE_UNAVAILABLE", "Database query failed", 503) from exc
    finally:
        engine.dispose()


@router.get("/dataset-versions")
def dataset_versions(
    execution: Annotated[ExecutionService, Depends(get_execution)],
) -> list[dict[str, Any]]:
    with database() as db:
        rows = db.execute(
            text("""SELECT id, label, status, created_at, published_at
                    FROM mobius.dataset_version
                    WHERE is_synthetic = :synthetic
                    ORDER BY created_at DESC"""),
            {"synthetic": execution.adapter.synthetic},
        ).mappings()
        return [dict(row) for row in rows]


@router.get("/variants")
def variants(
    execution: Annotated[ExecutionService, Depends(get_execution)],
    subcategory: str | None = None,
    powertrain: str | None = None,
) -> list[dict[str, Any]]:
    with database() as db:
        rows = db.execute(
            text("""
                SELECT v.id, v.subcategory_code, v.powertrain_code, v.sub_type,
                       v.make, v.model, v.variant, v.model_year, v.kerb_weight_kg,
                       s.functional_unit, d.label AS dataset_version
                FROM mobius.vehicle_variant v
                JOIN mobius.subcategory s ON s.code = v.subcategory_code
                JOIN mobius.dataset_version d ON d.id = v.dataset_version_id
                WHERE (CAST(:subcategory AS text) IS NULL OR v.subcategory_code = :subcategory)
                  AND (CAST(:powertrain AS text) IS NULL OR v.powertrain_code = :powertrain)
                  AND d.is_synthetic = :synthetic
                ORDER BY v.model, v.variant
            """),
            {
                "subcategory": subcategory,
                "powertrain": powertrain,
                "synthetic": execution.adapter.synthetic,
            },
        ).mappings()
        result = []
        for row in rows:
            item = dict(row)
            item["make"] = item["make"] or ""
            result.append(item)
        return result


@router.get("/parameters")
def parameters(
    execution: Annotated[ExecutionService, Depends(get_execution)],
    dataset_version: str | None = None,
) -> list[dict[str, Any]]:
    with database() as db:
        rows = db.execute(
            text("""
                SELECT p.code, p.description AS label, p.unit_symbol AS unit,
                       p.base_value AS base, p.low_value AS low, p.high_value AS high,
                       p.source_id, p.locator, p.assumption_note, p.publication_status,
                       d.label AS dataset_version, s.citation_key, s.title,
                       s.publisher, s.edition, l.code AS licence_code
                FROM mobius.parameter p
                JOIN mobius.dataset_version d ON d.id = p.dataset_version_id
                LEFT JOIN mobius.source s ON s.id = p.source_id
                LEFT JOIN mobius.licence l ON l.id = s.licence_id
                WHERE (CAST(:dataset_version AS text) IS NULL OR d.label = :dataset_version)
                  AND d.is_synthetic = :synthetic
                ORDER BY p.code, d.created_at DESC
            """),
            {"dataset_version": dataset_version, "synthetic": execution.adapter.synthetic},
        ).mappings()
        result = []
        for row in rows:
            source = None
            if row["source_id"]:
                source = {
                    "id": row["source_id"],
                    "citation_key": row["citation_key"],
                    "title": row["title"],
                    "publisher": row["publisher"],
                    "edition": row["edition"],
                    "locator": row["locator"] or "",
                    "licence_code": row["licence_code"],
                }
            result.append(
                {
                    "code": row["code"],
                    "label": row["label"],
                    "unit": row["unit"],
                    "base": row["base"],
                    "low": row["low"],
                    "high": row["high"],
                    "step": 0,
                    "applies_to": [],
                    "status": "sourced" if source else "assumption",
                    "why": row["assumption_note"] or row["label"],
                    "source": source,
                    "quality": None,
                    "note": f"Dataset {row['dataset_version']}; parameter quality is unavailable",
                }
            )
        return result


def coverage_for(
    db: Connection, variant_id: UUID, execution: ExecutionService | None = None
) -> dict[str, Any]:
    variant = (
        db.execute(
            text("""
            SELECT v.id, v.subcategory_code, v.powertrain_code, v.kerb_weight_kg,
                   v.dataset_version_id, d.status, d.is_synthetic
            FROM mobius.vehicle_variant v
            JOIN mobius.dataset_version d ON d.id = v.dataset_version_id
            WHERE v.id = :id
        """),
            {"id": variant_id},
        )
        .mappings()
        .first()
    )
    if variant is None:
        raise MobiusError("NOT_AVAILABLE", "Variant does not exist", 404)
    gaps = []
    if variant["status"] != "published" and not (
        execution is not None and execution.adapter.synthetic and variant["is_synthetic"]
    ):
        gaps.append(
            {
                "code": "dataset_version",
                "label": "Published dataset",
                "stage": "scenario",
                "reason": "Variant belongs to an unpublished dataset",
                "assumable": False,
            }
        )
    if variant["kerb_weight_kg"] is None:
        gaps.append(
            {
                "code": "kerb_weight_kg",
                "label": "Kerb mass",
                "stage": "materials",
                "reason": "No vehicle-specific kerb mass",
                "assumable": True,
                "unit": "kg",
            }
        )
    required = db.execute(
        text("""
            SELECT required_parameters FROM mobius.category_profile
            WHERE subcategory_code = :subcategory AND powertrain_code = :powertrain
        """),
        {"subcategory": variant["subcategory_code"], "powertrain": variant["powertrain_code"]},
    ).scalar_one_or_none()
    if required is None:
        gaps.append(
            {
                "code": "category_profile",
                "label": "Required parameter profile",
                "stage": "parameter",
                "reason": "No parameter requirements defined for this pair",
                "assumable": False,
            }
        )
    else:
        available = set(
            db.execute(
                text("SELECT code FROM mobius.parameter WHERE dataset_version_id = :version"),
                {"version": variant["dataset_version_id"]},
            ).scalars()
        )
        for code in sorted(set(required) - available):
            gaps.append(
                {
                    "code": code,
                    "label": code,
                    "stage": "parameter",
                    "reason": "Required parameter is absent from this dataset version",
                    "assumable": False,
                }
            )
    composition = (
        db.execute(
            text(
                "SELECT count(*) AS count, sum(mass_kg) AS mass "
                "FROM mobius.vehicle_composition WHERE variant_id = :id"
            ),
            {"id": variant_id},
        )
        .mappings()
        .one()
    )
    if composition["count"] == 0:
        gaps.append(
            {
                "code": "vehicle_composition",
                "label": "Vehicle composition",
                "stage": "materials",
                "reason": "No vehicle-specific material inventory",
                "assumable": False,
            }
        )
    elif (
        variant["kerb_weight_kg"] is not None
        and abs(composition["mass"] - variant["kerb_weight_kg"]) > 0.03 * variant["kerb_weight_kg"]
    ):
        gaps.append(
            {
                "code": "composition_mass_balance",
                "label": "Composition mass balance",
                "stage": "materials",
                "reason": "Material inventory differs from kerb mass by more than 3%",
                "assumable": False,
            }
        )
    model = (
        db.execute(
            text("""SELECT engine, engine_version, synthetic FROM mobius.vehicle_product_system
                WHERE variant_id = :id"""),
            {"id": variant_id},
        )
        .mappings()
        .first()
    )
    if (
        model is None
        or execution is None
        or model["engine"] != execution.adapter.kind
        or (
            model["engine_version"] != execution.adapter.version
            or bool(model["synthetic"]) != execution.adapter.synthetic
        )
    ):
        gaps.append(
            {
                "code": "product_system",
                "label": "Seven-stage product system",
                "stage": "scenario",
                "reason": "No compatible engine product system is linked",
                "assumable": False,
            }
        )
    specs = db.execute(
        text("SELECT count(*) FROM mobius.vehicle_specification WHERE variant_id = :id"),
        {"id": variant_id},
    ).scalar_one()
    if specs == 0:
        gaps.append(
            {
                "code": "vehicle_specifications",
                "label": "Vehicle specifications",
                "stage": "parameter",
                "reason": "No variant-specific specifications",
                "assumable": False,
            }
        )
    if not variant["is_synthetic"]:
        missing_spec_sources = db.execute(
            text(
                "SELECT count(*) FROM mobius.vehicle_specification "
                "WHERE variant_id = :id AND "
                "(source_id IS NULL OR locator IS NULL OR quality->>'verification' <> 'verified')"
            ),
            {"id": variant_id},
        ).scalar_one()
        if missing_spec_sources:
            gaps.append(
                {
                    "code": "vehicle_specification_sources",
                    "label": "Verified specification sources",
                    "stage": "parameter",
                    "reason": "Variant specifications lack verified source links",
                    "assumable": False,
                }
            )
        missing_composition_sources = db.execute(
            text(
                "SELECT count(*) FROM mobius.vehicle_composition "
                "WHERE variant_id = :id AND (source_id IS NULL OR locator IS NULL)"
            ),
            {"id": variant_id},
        ).scalar_one()
        if missing_composition_sources:
            gaps.append(
                {
                    "code": "composition_sources",
                    "label": "Composition sources",
                    "stage": "materials",
                    "reason": "Material inventory lacks source links",
                    "assumable": False,
                }
            )
    return {"variant_id": variant_id, "complete": not gaps, "gaps": gaps}


@router.get("/variants/{variant_id}/coverage")
def coverage(
    variant_id: UUID, execution: Annotated[ExecutionService, Depends(get_execution)]
) -> dict[str, Any]:
    with database() as db:
        return coverage_for(db, variant_id, execution)


@router.post("/runs", status_code=202)
def create_run(
    body: RunCreate, execution: Annotated[ExecutionService, Depends(get_execution)]
) -> dict[str, Any]:
    with execution.engine.begin() as db:
        version_id, snapshot = resolve_snapshot(
            db, body.variant_id, body.scenario, execution.adapter
        )
        run_id, _ = enqueue(db, version_id, body.variant_id, snapshot, execution.adapter.kind)
    with execution.db() as db:
        return _run_status(db, run_id)


@router.get("/runs/{run_id}")
def run_status(run_id: UUID) -> dict[str, Any]:
    with database() as db:
        return _run_status(db, run_id)


def _run_status(db: Connection, run_id: UUID) -> dict[str, Any]:
    row = (
        db.execute(
            text("""
                SELECT r.id, r.variant_id, r.status, r.snapshot_hash, d.label AS dataset_version,
                       r.engine, r.created_at, r.finished_at, r.error
                FROM mobius.calc_run r
                JOIN mobius.dataset_version d ON d.id = r.dataset_version_id
                WHERE r.id = :id
            """),
            {"id": run_id},
        )
        .mappings()
        .first()
    )
    if row is None:
        raise MobiusError("NOT_AVAILABLE", "Run does not exist", 404)
    return {**dict(row), "mode": "live"}


@router.get("/runs/{run_id}/snapshot")
def run_snapshot(run_id: UUID) -> dict[str, Any]:
    with database() as db:
        row = (
            db.execute(
                text("SELECT snapshot, snapshot_hash FROM mobius.calc_run WHERE id = :id"),
                {"id": run_id},
            )
            .mappings()
            .first()
        )
        if row is None:
            raise MobiusError("NOT_AVAILABLE", "Run does not exist", 404)
        return {
            "run_id": run_id,
            "snapshot_hash": row["snapshot_hash"],
            "snapshot": row["snapshot"],
        }
