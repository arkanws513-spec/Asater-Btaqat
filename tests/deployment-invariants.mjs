import fs from "node:fs";
import assert from "node:assert/strict";

const pages = fs.readFileSync(".github/workflows/pages.yml", "utf8");
const godotBuild = fs.readFileSync("godot/build-web.sh", "utf8");
const godotShell = fs.readFileSync("godot/build/web/index.html", "utf8");
const dockerfile = fs.readFileSync("Dockerfile", "utf8");
const dockerignore = fs.readFileSync(".dockerignore", "utf8");

assert.ok(pages.includes("run: node --test tests/*.mjs"), "Pages must pass the complete game regression suite before deployment");
assert.match(pages, /mkdir -p _site/, "Pages must build an explicit production staging directory");
assert.match(pages, /cp -a index\.html realtime\.html favicon\.svg \*\.css \*\.js assets _site\//, "Pages must stage every root runtime file and game asset");
assert.match(pages, /path: _site/, "Pages must upload only the staged runtime directory");
assert.doesNotMatch(pages, /path: \.\s*$/m, "Pages must not upload the entire repository");
assert.doesNotMatch(pages, /godot\//, "the separate Godot build must not inflate the browser deployment artifact");
assert.match(pages, /test -s _site\/realtime\.html/, "the standalone real-time mode must remain deployed");
assert.match(pages, /rm -f _site\/assets\/battle\/epic-arena\.png/, "unused source-only arena PNG masters must be excluded from the phone download");
assert.match(pages, /file_00000000e44881f481df07b81884f1fd\.png/, "the duplicate 3.4 MB arena source image must be pruned from deployment");
assert.match(pages, /file_00000000eb9081f4a4cf182ebf92d25c\.png/, "the unused alternate arena source image must be pruned from deployment");

assert.match(godotBuild, /viewport-fit=cover/, "future Godot Web exports must include mobile safe-area support");
assert.match(godotBuild, /touch-action: pinch-zoom/, "future Godot Web exports must preserve pinch zoom");
assert.match(godotBuild, /<html lang="ar" dir="rtl">/, "future Godot Web exports must identify the Arabic document");
assert.match(godotShell, /<html lang="ar" dir="rtl">/, "the checked-in Godot Web export must be Arabic");
assert.match(godotShell, /viewport-fit=cover/, "the checked-in Godot Web export must respect phone safe areas");
assert.match(godotShell, /touch-action: pinch-zoom/, "the checked-in Godot Web export must allow pinch zoom");
assert.doesNotMatch(godotShell, /user-scalable=no|maximum-scale=1/, "the Godot Web export must not block user zoom");

assert.match(dockerfile, /COPY index\.html modes\.css modes\.js duel\.css duel\.js game-visual\.css realtime\.html realtime\.css realtime\.js/, "the Nginx image must include the documented browser runtime");
assert.match(dockerignore, /\*\*\s*!index\.html[\s\S]*!realtime\.js/, "the Docker context must stay restricted to runtime files");

console.log("DEPLOYMENT_INVARIANTS_PASS: lean Pages artifact, preserved realtime page, restricted Docker image and accessible Arabic Godot web shell");
