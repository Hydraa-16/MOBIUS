import numpy as np
import pytest

from app.engine.numpy_solver import MatrixModel, NumpyEngine


def test_two_process_toy_system() -> None:
    # Process 0: 1 kWh electricity, emits 0.7 kg CO2.
    # Process 1: 1 km driving, consumes 0.15 kWh, emits nothing directly.
    a = np.array([[1.0, -0.15], [0.0, 1.0]])
    b = np.array([[0.7, 0.0]])
    c = np.array([1.0])
    model = MatrixModel(a, b, c, ["electricity", "driving"])
    total, per_process = NumpyEngine.solve(model, np.array([0.0, 100.0]))
    assert total == pytest.approx(100 * 0.15 * 0.7)
    assert per_process.sum() == pytest.approx(total)  # V4 shape: contributions sum to total


def test_non_square_rejected() -> None:
    model = MatrixModel(np.ones((2, 3)), np.ones((1, 3)), np.ones(1), ["a", "b", "c"])
    with pytest.raises(ValueError):
        NumpyEngine.solve(model, np.ones(2))
