import os

import pytest

DB_URL = os.environ.get("MOBIUS_TEST_DATABASE_URL")


def pytest_collection_modifyitems(config: pytest.Config, items: list[pytest.Item]) -> None:
    if DB_URL:
        return
    skip_db = pytest.mark.skip(reason="set MOBIUS_TEST_DATABASE_URL to run database tests")
    for item in items:
        if "db" in item.keywords:
            item.add_marker(skip_db)
