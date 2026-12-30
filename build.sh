#!/bin/sh
# Compile the Blood program to WebAssembly and put it inside one HTML file, dist/index.html.
# The copy at the top of the repo is the page that GitHub Pages serves.
set -eu
cd "$(dirname "$0")"
mkdir -p dist
(cd game && blood check && blood build jet --target wasm32-unknown-unknown --emit cdylib -o ../dist/jet.wasm)
python3 - <<'P'
import base64
wasm = base64.b64encode(open("dist/jet.wasm", "rb").read()).decode()
page = open("web/page.html").read().replace("__WASM__", wasm)
open("dist/index.html", "w").write(page)
print("dist/index.html", len(page), "bytes")
P
cp dist/index.html index.html
