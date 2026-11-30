"""openLCA IPC adapter (ADR 0001). Owner: Track 2.

Phase 1 task: connect with olca-ipc, round-trip one JSON-LD process, calculate a toy
product system, and dispose of results after extraction. Pin versions in engine.lock.toml.
"""

import urllib.error
import urllib.request


class OpenLcaEngine:
    kind = "openlca-ipc"

    def __init__(self, url: str, timeout_s: float = 120.0, retries: int = 1) -> None:
        self.url = url.rstrip("/")
        self.timeout_s = timeout_s
        self.retries = retries

    def ping(self) -> bool:
        try:
            with urllib.request.urlopen(self.url, timeout=2):
                return True
        except urllib.error.HTTPError:
            return True  # server answered, even if not with 200 on "/"
        except (urllib.error.URLError, TimeoutError, OSError):
            return False

    def client(self):  # type: ignore[no-untyped-def]
        """Return an olca_ipc client. Requires the `engine` extra."""
        import olca_ipc  # type: ignore[import-not-found]

        port = int(self.url.rsplit(":", 1)[-1])
        return olca_ipc.Client(port)
