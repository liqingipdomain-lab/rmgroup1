#!/usr/bin/env bash
set -euo pipefail

SRC_HOST="16.176.140.21"

FILES=(
  "/www/wwwlogs/16.176.140.21_10.log"
  "/www/wwwlogs/16.176.140.21_12.log"
  "/www/wwwlogs/16.176.140.21_2.log"
  "/www/wwwlogs/16.176.140.21_6.log"
  "/www/wwwlogs/16.176.140.21_8.log"
  "/www/wwwlogs/16.176.140.21_16.log"
  "/www/wwwlogs/16.176.140.21_19390.log"
  "/www/wwwlogs/16.176.140.21_19400.log"
  "/www/wwwlogs/16.176.140.21_19410.log"
  "/www/wwwlogs/16.176.140.21_19420.log"
  "/www/wwwlogs/16.176.140.21_19430.log"
  "/www/wwwlogs/16.176.140.21_19440.log"
  "/www/wwwlogs/16.176.140.21_19450.log"
  "/www/wwwlogs/16.176.140.21_19460.log"
  "/www/wwwlogs/16.176.140.21_19470.log"
  "/www/wwwlogs/16.176.140.21_19480.log"
  "/www/wwwlogs/16.176.140.21_19490.log"
  "/www/wwwlogs/16.176.140.21_19500.log"
  "/www/wwwlogs/16.176.140.21_19510.log"
)

ok=0; bad=0
for f in "${FILES[@]}"; do
  if [[ ! -f "$f" ]]; then echo "missing local: $f"; bad=$((bad+1)); continue; fi
  src_sha=$(ssh -o BatchMode=yes root@${SRC_HOST} "sha256sum '$f'" 2>/dev/null | awk '{print $1}') || src_sha=""
  dst_sha=$(sha256sum "$f" | awk '{print $1}')
  if [[ -z "$src_sha" ]]; then echo "source checksum failed: $f"; bad=$((bad+1)); continue; fi
  if [[ "$src_sha" == "$dst_sha" ]]; then echo "OK  $f"; ok=$((ok+1)); else echo "DIFF $f"; bad=$((bad+1)); fi
done
echo "verify summary: ok=$ok bad=$bad"
exit $(( bad > 0 ? 1 : 0 ))

