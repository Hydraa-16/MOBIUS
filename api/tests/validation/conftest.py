"""Acceptance suite V1–V18. `make validate` prints which checks pass, fail or are open."""

from collections import defaultdict

import pytest

_status: dict[str, set[str]] = defaultdict(set)


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item: pytest.Item, call: pytest.CallInfo[None]):  # type: ignore[no-untyped-def]
    outcome = yield
    rep = outcome.get_result()
    marker = item.get_closest_marker("check")
    if marker and (rep.when == "call" or rep.skipped):
        _status[marker.args[0]].add(rep.outcome)


def pytest_terminal_summary(terminalreporter) -> None:  # type: ignore[no-untyped-def]
    if not _status:
        return
    tr = terminalreporter
    tr.section("MOBIUS acceptance checks")
    for cid in sorted(_status, key=lambda c: int(c[1:])):
        o = _status[cid]
        label = "FAIL" if "failed" in o else "OPEN" if o == {"skipped"} else "PASS"
        tr.write_line(f"  {cid:<4} {label}")
    passed = sum(1 for o in _status.values() if o == {"passed"})
    tr.write_line(f"  {passed}/18 passing")
