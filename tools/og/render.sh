#!/usr/bin/env bash
# Renders tools/og/og.html to static/og.jpg (1200×630) with headless Chrome (macOS).
# Drawn at 2× and scaled down for smooth edges.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="${here}/../../static/og.jpg"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
tmp="$(mktemp -d)"; trap 'rm -rf "${tmp}"' EXIT

"${chrome}" --headless=new --disable-gpu --hide-scrollbars --no-first-run \
  --user-data-dir="${tmp}/profile" --force-device-scale-factor=2 --window-size=1200,630 \
  --virtual-time-budget=8000 --screenshot="${tmp}/og.png" "file://${here}/og.html" 2>/dev/null

sips -z 630 1200 -s format jpeg -s formatOptions 88 "${tmp}/og.png" --out "${out}" >/dev/null
echo "wrote ${out} ($(sips -g pixelWidth -g pixelHeight "${out}" | awk '/pixel/{printf "%s ", $2}')px, $(du -k "${out}" | cut -f1) KB)"
