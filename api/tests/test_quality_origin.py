import pytest

from app.calc.quality import FIELDS, quality_shares


@pytest.mark.parametrize(
    ("origin", "transformation", "estimated", "proxy", "adapted"),
    [
        ("india", "none", False, 0, 0),
        ("india", "derived", False, 0, 0),
        ("india", "adapted", False, 0, 0),
        ("foreign_or_generic", "none", False, 1, 0),
        ("foreign_or_generic", "adapted", False, 0, 1),
        ("foreign_or_generic", "derived", False, 0, 0),
        ("foreign_or_generic", "none", True, 1, 0),
        ("foreign_or_generic", "adapted", True, 0, 1),
    ],
)
def test_origin_and_transformation_flags(origin, transformation, estimated, proxy, adapted):
    quality = {
        "source_type": "peer_reviewed",
        "verification": "unverified",
        "origin": origin,
        "transformation": transformation,
        "estimation_basis": "estimated" if estimated else "measured",
        "publication_status": "draft",
    }
    result = quality_shares([{"code": "x", "value": 10, "quality": quality}], 10, set())
    assert (result["proxy"], result["adapted"], result["estimated"]) == (
        proxy,
        adapted,
        int(estimated),
    )
    assert all(sum(result["by_field"][field].values()) == 1 for field in FIELDS)
