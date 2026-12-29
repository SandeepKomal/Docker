#!/usr/bin/env bash
# Builds and runs every example in book with real Docker, and checks each one answers.
set -euo pipefail
cd "$(dirname "$0")/../book"

wait_for() { # url, expected text
  for _ in $(seq 1 30); do
    if curl -fsS "$1" 2>/dev/null | grep -q "$2"; then echo "ok: $1"; return 0; fi
    sleep 2
  done
  echo "FAILED: $1 never answered with '$2'" >&2; return 1
}

echo "== 04 first image"
docker build -q -t book/first-image 04-your-first-dockerfile >/dev/null
docker run -d --rm --name first -p 18000:8000 -e APP_NAME=test book/first-image >/dev/null
trap 'docker rm -f first small hardened >/dev/null 2>&1 || true' EXIT
wait_for http://localhost:18000 "Hello from test"
docker rm -f first >/dev/null

echo "== 05 small images"
docker build -q -t book/small 05-build-cache-and-small-images >/dev/null
docker run -d --rm --name small -p 18080:8080 book/small >/dev/null
wait_for http://localhost:18080 "small image"
echo "size: $(docker image inspect book/small --format '{{.Size}}' | awk '{printf "%.1f MB", $1/1e6}')"
docker rm -f small >/dev/null

echo "== 09 compose basics"
(cd 09-docker-compose && docker compose up -d --build --quiet-pull >/dev/null 2>&1)
wait_for http://localhost:8080 "Hello from compose"
(cd 09-docker-compose && docker compose down >/dev/null 2>&1)

echo "== 10 full app (with production settings)"
cd 10-a-full-app
[ -f db_password.txt ] || openssl rand -hex 16 > db_password.txt
docker compose -f compose.yaml -f compose.prod.yaml up -d --build --quiet-pull >/dev/null 2>&1
wait_for http://localhost:8080/api/visits '"visits": 1'
wait_for http://localhost:8080/api/visits '"visits": 2'
wait_for http://localhost:8080/ "visited"
docker compose -f compose.yaml -f compose.prod.yaml down -v >/dev/null 2>&1
rm -f db_password.txt
cd ..

echo "== 12 hardened"
(cd 12-security && docker compose up -d --build --quiet-pull >/dev/null 2>&1)
wait_for http://localhost:8000 "Hello from my first image"
[ "$(cd 12-security && docker compose exec -T app id -u)" = 10001 ] && echo "ok: runs as uid 10001"
(cd 12-security && docker compose down >/dev/null 2>&1)
echo "all examples work"
