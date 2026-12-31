#!/bin/sh
# Bundles town.js. Needs a folder with three and esbuild installed; pass it, or it uses guide-models.
cd "$(dirname "$0")" && D="${1:-$HOME/claude/guide-models}/node_modules"
NODE_PATH="$D" "$D/.bin/esbuild" town.js --bundle --minify --format=esm --target=es2020 --outfile=../../motion/town.js
