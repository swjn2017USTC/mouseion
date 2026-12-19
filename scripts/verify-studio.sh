#!/bin/bash
set -eu
dir=$(mktemp -d)
cleanup() {
  if [ -n "${server:-}" ]; then
    kill "$server" 2>/dev/null || true
    wait "$server" || true
  fi
  rm -rf "$dir"
}
trap cleanup EXIT
if curl -s --max-time 2 http://127.0.0.1:8789/ -o /dev/null; then
  echo "Port 8789 is already in use" >&2
  exit 1
fi
yarn studio:build
wrangler="$(yarn bin wrangler)"
"$wrangler" d1 execute mouseion-studio --local --persist-to "$dir" --file studio/schema.sql
node <<'NODE' > "$dir/seed.sql"
const seed = JSON.stringify(require('./studio/templates.json')).replaceAll("'", "''");
console.log("INSERT INTO local_store VALUES(1,'" + seed + "');");
NODE
"$wrangler" d1 execute mouseion-studio --local --persist-to "$dir" --file "$dir/seed.sql"
"$wrangler" dev --local --ip 127.0.0.1 --var DEV_LOCAL:yes --port 8789 --persist-to "$dir" > "$dir/server.log" 2>&1 &
server=$!
for i in {1..60}; do
  if curl -fs http://127.0.0.1:8789/ -o /dev/null; then
    node scripts/test-studio.mjs
    exit 0
  fi
  sleep 0.5
done
tail -20 "$dir/server.log"
exit 1
