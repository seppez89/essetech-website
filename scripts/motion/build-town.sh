#!/bin/sh
# Bundles the 3D scenes (sorted, town, crew, wave on the homepage, pro on the service pages) with one shared copy of three.
# Needs a folder with three and esbuild installed; pass it, or it uses guide-models.
cd "$(dirname "$0")" && D="${1:-$HOME/claude/guide-models}/node_modules"
rm -f ../../motion/three-*.js
set -e; NODE_PATH="$D" "$D/.bin/esbuild" town.js crew.js wave.js sorted.js pro.js --bundle --splitting --chunk-names=three-[hash] --minify --format=esm --target=es2020 --outdir=../../motion
