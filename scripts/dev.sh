#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

trap "kill 0" EXIT

"$SCRIPT_DIR/run-backend.sh" &
BACKEND_PID=$!

"$SCRIPT_DIR/run-frontend.sh"

wait $BACKEND_PID

