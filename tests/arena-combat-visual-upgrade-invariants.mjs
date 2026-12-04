import fs from "node:fs";
import assert from "node:assert/strict";

const stage=fs.readFileSync("battle-stage.js","utf8");
const css=fs.readFileSync("battle-stage.css","utf8");
const html=fs.readFileSync("index.html","utf8");

assert.match(html,/battle-stage\.css\?v=23/,"combat clarity CSS must bypass stale mobile caches");
assert.match(stage,/health\.setAttribute\("role","progressbar"\)/);
assert.match(stage,/health\.setAttribute\("aria-valuenow",String\(Math\.round\(pct\)\)\)/);
assert.match(stage,/health\.setAttribute\("aria-valuetext",Math\.max\(0,unit\.hp\)\+" من "\+unit\.max\)/);
assert.match(stage,/b\.classList\.toggle\("criticalHealth",!dead&&pct<=25\)/);
assert.match(css,/#battleScreen \.playerFighter \.fighterHealth i\{[\s\S]*?linear-gradient\(90deg,#159c61/);
assert.match(css,/#battleScreen \.enemyFighter \.fighterHealth i\{[\s\S]*?linear-gradient\(90deg,#a91f3e/);
assert.match(css,/#battleScreen \.arenaFighter \.fighterName\{[\s\S]*?font-size:clamp\(/);
assert.match(css,/#battleScreen \.arenaFighter \.fighterHealth\{[\s\S]*?height:5px/);
assert.match(css,/@keyframes criticalHealthPulse/);
assert.match(css,/@media\(prefers-reduced-motion:reduce\)[\s\S]*?criticalHealth[\s\S]*?animation:none!important/);

console.log("ARENA_COMBAT_VISUAL_UPGRADE_PASS: team-colored health bars, readable mobile nameplates, low-health warning, accessible health progress values and reduced-motion support.");
