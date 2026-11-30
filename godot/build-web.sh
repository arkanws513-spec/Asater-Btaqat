#!/usr/bin/env bash
set -euo pipefail

VERSION="4.7.2"
ROOT="$(cd "$(dirname "$0")" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

GODOT_URL="https://github.com/godotengine/godot/releases/download/$VERSION-stable/Godot_v$VERSION-stable_linux.x86_64.zip"
TEMPLATES_URL="https://github.com/godotengine/godot/releases/download/$VERSION-stable/Godot_v$VERSION-stable_export_templates.tpz"

curl -fL --retry 3 --retry-delay 2 "$GODOT_URL" -o "$TMP/godot.zip"
curl -fL --retry 3 --retry-delay 2 "$TEMPLATES_URL" -o "$TMP/templates.tpz"
unzip -q "$TMP/godot.zip" -d "$TMP/godot"

GODOT_BIN="$TMP/godot/Godot_v$VERSION-stable_linux.x86_64"
if [[ ! -f "$GODOT_BIN" ]]; then
  echo "Godot Linux binary was not found in the release archive." >&2
  exit 1
fi
chmod +x "$GODOT_BIN"

TEMPLATE_DIR="$HOME/.local/share/godot/export_templates/$VERSION.stable"
mkdir -p "$TEMPLATE_DIR"
for TEMPLATE_NAME in web_nothreads_debug.zip web_nothreads_release.zip; do
  TEMPLATE_PATH="$(unzip -Z1 "$TMP/templates.tpz" | grep -E "(^|/)$TEMPLATE_NAME$" | head -n 1 || true)"
  if [[ -z "$TEMPLATE_PATH" ]]; then
    echo "Required Web template not found: $TEMPLATE_NAME" >&2
    unzip -Z1 "$TMP/templates.tpz" | grep -E 'web_.*(debug|release)\.zip

FONT_DIR="$ROOT/fonts"
FONT_FILE="$FONT_DIR/NotoSansArabic.ttf"
FONT_SHA256="63111B5B2E074DD48CC67692E0A2726D86EE94C1C37FE8598257B7B4E87E869E"
mkdir -p "$FONT_DIR"
if [[ ! -f "$FONT_FILE" ]] || [[ "$(sha256sum "$FONT_FILE" | awk '{print toupper($1)}')" != "$FONT_SHA256" ]]; then
  curl -fL --retry 3 "https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/NotoSansArabic%5Bwdth%2Cwght%5D.ttf" -o "$FONT_FILE"
fi
echo "$FONT_SHA256  $FONT_FILE" | sha256sum -c -
if [[ ! -f "$FONT_DIR/OFL.txt" ]]; then
  curl -fL "https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/OFL.txt" -o "$FONT_DIR/OFL.txt"
fi

"$GODOT_BIN" --headless --editor --path "$ROOT" --quit
"$GODOT_BIN" --headless --path "$ROOT" --script res://tests/test_rules.gd
mkdir -p "$ROOT/build/web"
"$GODOT_BIN" --headless --path "$ROOT" --export-release Web "$ROOT/build/web/index.html"

# Brotli keeps the WASM asset below Vercel's 100 MiB per-file limit.
node - "$ROOT/build/web/index.wasm" <<'NODE'
const fs = require('node:fs');
const zlib = require('node:zlib');
const file = process.argv[2];
const raw = fs.readFileSync(file);
const compressed = zlib.brotliCompressSync(raw, {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 }
});
fs.writeFileSync(file, compressed);
console.log('WASM: ' + raw.length + ' -> ' + compressed.length + ' bytes (Brotli)');
NODE

cat > "$ROOT/build/web/_headers" <<'HEADERS'
/index.wasm
  Content-Type: application/wasm
  Content-Encoding: br
HEADERS

find "$ROOT/build/web" -type f -printf '%f %s bytes\n' | sort
 | head -n 40 >&2
    exit 1
  fi
  unzip -p "$TMP/templates.tpz" "$TEMPLATE_PATH" > "$TEMPLATE_DIR/$TEMPLATE_NAME"
done

FONT_DIR="$ROOT/fonts"
FONT_FILE="$FONT_DIR/NotoSansArabic.ttf"
FONT_SHA256="63111B5B2E074DD48CC67692E0A2726D86EE94C1C37FE8598257B7B4E87E869E"
mkdir -p "$FONT_DIR"
if [[ ! -f "$FONT_FILE" ]] || [[ "$(sha256sum "$FONT_FILE" | awk '{print toupper($1)}')" != "$FONT_SHA256" ]]; then
  curl -fL --retry 3 "https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/NotoSansArabic%5Bwdth%2Cwght%5D.ttf" -o "$FONT_FILE"
fi
echo "$FONT_SHA256  $FONT_FILE" | sha256sum -c -
if [[ ! -f "$FONT_DIR/OFL.txt" ]]; then
  curl -fL "https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/OFL.txt" -o "$FONT_DIR/OFL.txt"
fi

"$GODOT_BIN" --headless --editor --path "$ROOT" --quit
"$GODOT_BIN" --headless --path "$ROOT" --script res://tests/test_rules.gd
mkdir -p "$ROOT/build/web"
"$GODOT_BIN" --headless --path "$ROOT" --export-release Web "$ROOT/build/web/index.html"

# Brotli keeps the WASM asset below Vercel's 100 MiB per-file limit.
node - "$ROOT/build/web/index.wasm" <<'NODE'
const fs = require('node:fs');
const zlib = require('node:zlib');
const file = process.argv[2];
const raw = fs.readFileSync(file);
const compressed = zlib.brotliCompressSync(raw, {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 }
});
fs.writeFileSync(file, compressed);
console.log('WASM: ' + raw.length + ' -> ' + compressed.length + ' bytes (Brotli)');
NODE

cat > "$ROOT/build/web/_headers" <<'HEADERS'
/index.wasm
  Content-Type: application/wasm
  Content-Encoding: br
HEADERS

find "$ROOT/build/web" -type f -printf '%f %s bytes\n' | sort
