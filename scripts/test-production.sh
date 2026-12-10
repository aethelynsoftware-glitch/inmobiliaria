#!/usr/bin/env bash
set -euo pipefail

# Next assigns the loopback port, so parallel suites cannot reuse another build.
log=$(mktemp)
next start demo-standalone --hostname 127.0.0.1 --port 0 >"$log" 2>&1 &
server_pid=$!
cleanup() {
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  rm -f "$log"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for ((attempt = 0; attempt < 300; attempt++)); do
  if ! kill -0 "$server_pid" 2>/dev/null; then
    cat "$log" >&2
    exit 1
  fi
  port=$(sed -nE 's/.*Local:[[:space:]]+http:\/\/127\.0\.0\.1:([0-9]+).*/\1/p' "$log")
  if [[ -n "$port" ]] && curl -fsS --noproxy '*' --max-time 2 "http://127.0.0.1:$port/" -o /dev/null 2>/dev/null; then
    PORT="$port" node --require ./tests/support/loopback.cjs --test tests/unit/*.mjs tests/e2e/*.cjs
    exit 0
  fi
  sleep 0.1
done

cat "$log" >&2
echo 'El servidor de producción no respondió en loopback.' >&2
exit 1
