#!/bin/sh
# Pre-flight gate for drelnajar.online.  Usage: scripts/preflight.sh [--quick]
# Exit 0 = safe to publish. Non-zero = do not publish (the report says what broke).
cd "$(dirname "$0")/.." || exit 1
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
python3 scripts/preflight.py "$@"
python3 scripts/media_guard.py --root . || exit 1
