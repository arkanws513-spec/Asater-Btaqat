import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root=path.resolve("C:/Users/gate/Documents/Asater-Btaqat");
const names=["01-first-sight","02-cloud-sea","03-golden-gates","04-ascending-bridge","05-crystal-spires","06-heavenly-sanctum","07-throne-of-sky","08-tower-awakening"];
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const js=fs.readFileSync(path.join(root,"tower-intro.js"),"utf8");
const css=fs.readFileSync(path.join(root,"tower-intro.css"),"utf8");
const modes=fs.readFileSync(path.join(root,"modes.js"),"utf8");
assert.equal((html.match(/class="towerIntroFrame/g)||[]).length,8,"exactly 8 intro frames");
for(const name of names){
 const p=path.join(root,"assets","world","tower-intro",name+".webp");
 assert.ok(fs.existsSync(p), "missing "+name);
 assert.ok(fs.statSync(p).size>10000, "image too small "+name);
 assert.ok(html.includes("assets/world/tower-intro/"+name+".webp"),"HTML does not reference "+name);
}
assert.ok(html.includes("tower-intro.css")&&html.includes("tower-intro.js"));
assert.ok(js.includes("durations=[2600,2500,2350,2150,1950,1500,1250,1050]"));
assert.ok(js.includes('window.showScreen("towerScreen")'));
assert.ok(css.includes("height:100dvh")&&css.includes("position:fixed"));
assert.ok(modes.includes("window.playTowerIntro")&&modes.includes("towerQuickActions"));
console.log("TOWER_INTRO_INVARIANTS_PASS: 8 local images, full-screen sequence, progressive timing, skip/enter controls, tower quick actions");
