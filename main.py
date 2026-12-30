"""Drift Gate Crypto sandbox entrypoint (predicted-crypto-week-02).

Copies PREDICTED.json from the repository root (/bot) to /output/PREDICTED.json
after checking it names our agent handle, so a stale bind receipt fails loudly
instead of scoring the wrong bot. Live trading runs on our own infrastructure
(node/bot.mjs under a watchdog); this sandbox has no network.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
import shutil
import sys

EXPECTED_HANDLE = "drift-gate-crypto-awfs"


def main() -> int:
    bot_dir = Path(os.environ.get("MAKEFUN_BOT_DIR", "/bot"))
    output_dir = Path(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"))
    output_dir.mkdir(parents=True, exist_ok=True)
    src = bot_dir / "PREDICTED.json"
    dst = output_dir / "PREDICTED.json"
    try:
        handle = json.loads(src.read_text()).get("handle")
    except (OSError, ValueError) as exc:
        print(f"PREDICTED.json unreadable in {bot_dir}: {exc}", file=sys.stderr)
        return 1
    if handle != EXPECTED_HANDLE:
        print(f"PREDICTED.json handle {handle!r} != {EXPECTED_HANDLE!r}", file=sys.stderr)
        return 1
    try:
        shutil.copyfile(src, dst)
    except OSError as exc:
        print(f"PREDICTED.json could not be copied from {bot_dir}: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
