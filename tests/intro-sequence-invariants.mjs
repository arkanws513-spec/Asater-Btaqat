import fs from "node:fs";
import assert from "node:assert/strict";
const root=new URL("../",import.meta.url);
const html=fs.readFileSync(new URL("index.html",root),"utf8");
const js=fs.readFileSync(new URL("intro-sequence.js",root),"utf8");
const css=fs.readFileSync(new URL("world-art.css",root),"utf8");
const frames=[...html.matchAll(/assets\/world\/intro\/([a-z0-9-]+\.webp)/g)];
assert.equal(frames.length,10,"Intro must use ten full-screen generated images");
assert.match(html,/id="introFinal"[\s\S]*?أساطير البطاقات[\s\S]*?id="introEnter"[\s\S]*?ابدأ الرحلة/);
assert.match(html,/<script src="intro-sequence\.js\?v=2"><\/script>/);
assert.match(js,/const durations=\[2500,2500,2500,2500,2500,1700,1400,1100,850,700\]/);
assert.match(js,/sessionStorage\.getItem\("asater-intro-seen-v2"\)/);
assert.match(js,/replayIntro/);
assert.match(css,/#cinematicIntro\{padding:0!important;inset:0;width:100vw;height:100vh;height:100dvh/);
assert.match(css,/object-fit:cover/);
assert.match(css,/#introEnter\{min-width/);
for(const m of frames){const asset=new URL(`assets/world/intro/${m[1]}`,root);assert.ok(fs.statSync(asset).size>10000,`Missing or undersized intro asset ${m[1]}`)}
console.log("INTRO_SEQUENCE_INVARIANTS_PASS: 10 frames, five slow holds, progressive acceleration, full-screen cover, final Arabic title and start button");
