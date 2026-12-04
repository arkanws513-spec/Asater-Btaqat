import fs from "node:fs";
import assert from "node:assert/strict";
const html=fs.readFileSync("index.html","utf8");
const icon=fs.readFileSync("favicon.svg","utf8");
assert.match(html,/<link rel="icon" type="image\/svg\+xml" href="favicon\.svg\?v=1">/);
assert.match(icon,/<svg[^>]+viewBox="0 0 64 64"/);
assert.match(icon,/<linearGradient id="g"/);
assert.doesNotMatch(html,/href="\/favicon\.ico"/);
console.log("FAVICON_INVARIANTS_PASS: local SVG app icon is linked; no missing root favicon.ico request.");
