#!/bin/bash
# Rebuilds /level-up-japanese/kon.js from this folder. Needs three@0.188 and esbuild: pass their node_modules folder.
set -e; cd "$(dirname "$0")"; NODE_PATH="${1:?node_modules folder}" "$1/.bin/esbuild" kon.js --bundle --format=esm --minify --target=es2021 --legal-comments=none --outfile=../../level-up-japanese/kon.js
