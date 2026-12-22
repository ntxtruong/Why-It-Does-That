#!/usr/bin/env bash
# Rebuilds vendor/three.min.js (global THREE) from the pinned npm package. No CDN is used at build or render time.
set -euo pipefail; cd "$(dirname "$0")/../../.."
npx esbuild tools/stage3d/vendor/entry.js --bundle --minify --format=iife --global-name=THREE --legal-comments=none \
  --banner:js="/* three.js $(node -p "JSON.parse(require('fs').readFileSync('node_modules/three/package.json')).version"), MIT licence, see LICENSE.three.txt */" --outfile=tools/stage3d/vendor/three.min.js
cp node_modules/three/LICENSE tools/stage3d/vendor/LICENSE.three.txt
