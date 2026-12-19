#!/bin/sh
# Run in an Orca --keep-open terminal. Never initializes or migrates a database.
set -eu
noel_pg_bin=/opt/homebrew/opt/postgresql@17/bin
noel_pg_data=/tmp/noel-api-db/data
noel_pg_log=/tmp/noel-api-db/server.log
if [ ! -f "$noel_pg_data/PG_VERSION" ] || [ "$(cat "$noel_pg_data/PG_VERSION")" != 17 ]; then
  echo 'Existing PostgreSQL 17 data directory is required. No initialization attempted.' >&2
  exit 1
fi
if "$noel_pg_bin/pg_isready" -h 127.0.0.1 -p 55438 -d noel_local >/dev/null 2>&1; then
  echo '55438 already accepts connections. Run the health check; do not launch another instance.' >&2
  exit 1
fi
exec "$noel_pg_bin/postgres" -D "$noel_pg_data" -h 127.0.0.1 -p 55438 2>> "$noel_pg_log"
