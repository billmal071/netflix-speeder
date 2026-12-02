#!/usr/bin/env bash
# Builds dist/netflix-speeder.zip containing only the files Chrome needs.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
rm -f dist/netflix-speeder.zip
zip -r dist/netflix-speeder.zip manifest.json content.js inject.js popup.html popup.js icons LICENSE
echo "Built dist/netflix-speeder.zip"
