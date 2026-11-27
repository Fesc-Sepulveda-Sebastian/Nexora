import os
import shutil
import signal
import sys
import tempfile
from pathlib import Path
import uvicorn

ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

tmp_dir = tempfile.mkdtemp(prefix="nexora_e2e_")
db_path = Path(tmp_dir) / "e2e_nexora.db"
uploads_dir = Path(tmp_dir) / "uploads"

os.environ["DATABASE_URL"] = f"sqlite:///{db_path.as_posix()}"
os.environ["LOCAL_STORAGE_DIR"] = uploads_dir.as_posix()
os.environ.setdefault("ENV", "development")

from app.main import app  # noqa: E402


def _force_exit(*_args) -> None:
    shutil.rmtree(tmp_dir, ignore_errors=True)
    os._exit(0)


def main() -> None:
    for sig_name in ("SIGINT", "SIGTERM", "SIGBREAK"):
        sig = getattr(signal, sig_name, None)
        if sig is not None:
            signal.signal(sig, _force_exit)

    port = int(os.getenv("E2E_BACKEND_PORT", "8081"))
    try:
        uvicorn.run(
            app,
            host="127.0.0.1",
            port=port,
            log_level="info",
            timeout_keep_alive=1,
            timeout_graceful_shutdown=1,
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
