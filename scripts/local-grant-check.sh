#!/bin/bash
# Local verification of /api/shared/master/grant secret gate.
# Usage: MASTER_TEST_PORT=3999 ./local-grant-check.sh <mode: nosecret|withsecret>
set -u
cd /workspace/repos/destiny-tarot-v0- || exit 1
export PATH=/workspace/.local/tools/node-v22.14.0-linux-x64/bin:$PATH
PORT=${MASTER_TEST_PORT:-3999}
BASE="http://127.0.0.1:${PORT}/api/shared/master/grant"

echo "== starting next start (mode=${1:-withsecret}) =="
NEXT_TELEMETRY_DISABLED=1 ./node_modules/.bin/next start -p "$PORT" > /workspace/tmp/master-grant-check/local-server.log 2>&1 &
SRV=$!
for i in $(seq 1 40); do
  sleep 1
  if curl -s -o /dev/null "$BASE" -X OPTIONS; then break; fi
done

echo "-- 1) no secret header --"
curl -s -o /tmp/g1 -w "%{http_code} " -X POST "$BASE" -H 'Content-Type: application/json' \
  -d '{"grantedBy":"대질주","targetNickname":"__zz_nonexistent_target__","amount":1}'; cat /tmp/g1; echo

echo "-- 2) wrong secret --"
curl -s -o /tmp/g2 -w "%{http_code} " -X POST "$BASE" -H 'Content-Type: application/json' -H "x-master-secret: wrong-value-123" \
  -d '{"grantedBy":"대질주","targetNickname":"__zz_nonexistent_target__","amount":1}'; cat /tmp/g2; echo

echo "-- 3) bearer wrong secret --"
curl -s -o /tmp/g3 -w "%{http_code} " -X POST "$BASE" -H 'Content-Type: application/json' -H "Authorization: Bearer nope-nope" \
  -d '{"grantedBy":"대질주","targetNickname":"__zz_nonexistent_target__","amount":1}'; cat /tmp/g3; echo

if [ "${1:-withsecret}" = "withsecret" ] && [ -n "${DESTINY_TAROT_MASTER_SECRET:-}" ]; then
  echo "-- 4) correct secret, nonexistent target (auth passes → 404) --"
  curl -s -o /tmp/g4 -w "%{http_code} " -X POST "$BASE" -H 'Content-Type: application/json' -H "x-master-secret: $DESTINY_TAROT_MASTER_SECRET" \
    -d '{"grantedBy":"대질주","targetNickname":"__zz_nonexistent_target__","amount":1}'; cat /tmp/g4; echo

  echo "-- 5) correct secret via Bearer, nonexistent target --"
  curl -s -o /tmp/g5 -w "%{http_code} " -X POST "$BASE" -H 'Content-Type: application/json' -H "Authorization: Bearer $DESTINY_TAROT_MASTER_SECRET" \
    -d '{"grantedBy":"대질주","targetNickname":"__zz_nonexistent_target__","amount":1}'; cat /tmp/g5; echo
fi

echo "-- 6) preflight allowed headers --"
curl -s -X OPTIONS -D - -o /dev/null "$BASE" | grep -i "access-control-allow-headers"

kill $SRV 2>/dev/null
wait $SRV 2>/dev/null
echo "== server stopped =="
