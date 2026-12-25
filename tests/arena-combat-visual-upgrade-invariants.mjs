import fs from "node:fs";
import assert from "node:assert/strict";

const stage=fs.readFileSync("battle-stage.js","utf8");
const css=fs.readFileSync("battle-stage.css","utf8");
const html=fs.readFileSync("index.html","utf8");

assert.ok(html.includes("battle-stage.css?v=27"),"combat motion CSS cache version");
assert.match(stage,/health\.setAttribute\("role","progressbar"\)/);
assert.match(stage,/health\.setAttribute\("aria-valuenow",String\(Math\.round\(pct\)\)\)/);
assert.match(stage,/health\.setAttribute\("aria-valuetext",Math\.max\(0,unit\.hp\)\+" من "\+unit\.max\)/);
assert.match(stage,/b\.classList\.toggle\("criticalHealth",!dead&&pct<=25\)/);
assert.match(css,/#battleScreen \.playerFighter \.fighterHealth i\{[\s\S]*?linear-gradient\(90deg,#159c61/);
assert.match(css,/#battleScreen \.enemyFighter \.fighterHealth i\{[\s\S]*?linear-gradient\(90deg,#a91f3e/);
assert.match(css,/#battleScreen \.arenaFighter \.fighterName\{[\s\S]*?font-size:clamp\(/);
assert.match(css,/#battleScreen \.arenaFighter \.fighterHealth\{[\s\S]*?height:5px/);
assert.ok(css.includes("@keyframes criticalHealthPulse"));
assert.ok(css.includes("@keyframes arenaDashHero"));
assert.ok(css.includes("@keyframes arenaTargetRecoil"));
assert.ok(css.includes("@keyframes arenaTargetSpriteRecoil"));
assert.ok(css.includes("translate3d(var(--dash-x,0),var(--dash-y,0),0)"));
assert.ok(css.includes(".arenaFighter.arenaReceivingHit"));
assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
console.log("ARENA_COMBAT_VISUAL_UPGRADE_PASS: team health, mobile labels, critical health, accessible health values, dash/recoil motion and reduced-motion support.");

