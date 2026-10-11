#!/usr/bin/env bash
# Compatibility entrypoint; Windows users can run render-cards.mjs directly.
set -euo pipefail
exec node "$(cd "$(dirname "$0")" && pwd)/render-cards.mjs" "$@"
