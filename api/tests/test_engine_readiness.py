from app.engine_adapter import ProductionAdapter, SyntheticMatrixAdapter


def test_production_adapter_is_fail_closed():
    state = ProductionAdapter().readiness()
    assert not state.transport_reachable
    assert not state.product_system_available
    assert not state.production_executable
    assert not state.synthetic_executable


def test_synthetic_adapter_reports_only_test_capability():
    state = SyntheticMatrixAdapter().readiness()
    assert state.transport_reachable
    assert state.adapter_available
    assert state.version_compatible
    assert state.product_system_available
    assert state.synthetic_executable
    assert not state.production_executable
