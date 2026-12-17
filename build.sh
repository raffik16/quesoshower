#!/usr/bin/env bash
# Vercel build: install a pinned Hugo, then build the site into public/.
# Locally, just run `hugo server` (or `hugo build --minify`) instead.
set -euo pipefail

HUGO_VERSION=0.172.3

if [[ "$(uname -s)" == "Linux" ]] && ! hugo version 2>/dev/null | grep -q "v${HUGO_VERSION}"; then
  echo "Installing Hugo ${HUGO_VERSION}..."
  dir="$(mktemp -d)"
  curl -sfL "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_${HUGO_VERSION}_linux-amd64.tar.gz" | tar -xz -C "${dir}" hugo
  export PATH="${dir}:${PATH}"
fi

hugo version
hugo build --gc --minify
