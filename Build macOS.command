#!/bin/bash
set -eu
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null; then
    echo "Potrzebujesz Pythona 3. Zobacz safari/README.md." >&2
    exit 1
fi
exec python3 safari/build_macos.py --reveal "$@"
