#!/usr/bin/env bash
# Rebuilds the sample:  bash tools/stage3d/demo/build.sh /tmp/demo   then  cd /tmp/demo && node <repo>/tools/stage/sheet.js out.jpg 0:11:1
set -euo pipefail; D="$(cd "$(dirname "$0")" && pwd)"; R="$D/../../.."; mkdir -p "$1"; cp "$D"/{scenes.js,timeline.json,script.json} "$R/ep74-3d/hyperframes.json" "$1/"; cp "$R/node_modules/gsap/dist/gsap.min.js" "$1/"; cd "$1"
ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=mono -t 11.2 mix.wav; node "$R/tools/stage/build.js"; node "$R/tools/stage3d/build.js"
