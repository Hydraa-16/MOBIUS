"""NumPy matrix-solver fallback (ADR 0003).

Solves the standard LCA system over the same exported model:
    A s = f        technology matrix A, final demand f  → scaling vector s
    g  = B s       intervention matrix B                → inventory g
    h  = c · g     characterisation vector c (GWP100)   → impact h

It must pass V1–V18 before any of its results are shown.
"""

from dataclasses import dataclass

import numpy as np
import numpy.typing as npt

FloatArray = npt.NDArray[np.float64]


@dataclass(frozen=True)
class MatrixModel:
    technology: FloatArray  # A: products × processes
    interventions: FloatArray  # B: elementary flows × processes
    characterisation: FloatArray  # c: elementary flows
    process_ids: list[str]


class NumpyEngine:
    kind = "numpy-fallback"

    def ping(self) -> bool:
        return True

    @staticmethod
    def solve(model: MatrixModel, demand: FloatArray) -> tuple[float, FloatArray]:
        """Return (total impact, per-process direct contributions)."""
        a = model.technology
        if a.shape[0] != a.shape[1]:
            raise ValueError("technology matrix must be square")
        scaling = np.linalg.solve(a, demand)
        per_process = model.characterisation @ (model.interventions * scaling)
        return float(per_process.sum()), per_process
