import fs from "node:fs";
import assert from "node:assert/strict";
const html=fs.readFileSync("index.html","utf8");
const motion=fs.readFileSync("battle-motion.css","utf8");
const cinematic=fs.readFileSync("battle-cinematic.js","utf8");
const motionJs=fs.readFileSync("battle-motion.js","utf8");
assert.ok(html.includes("battle-motion.css?v=7"));
assert.match(motionJs,/getBattleSkillStyle\(a\.id\)/,"Each attack must select its element style");
for(const skill of ["flame","ice","lightning","radiant","illusion","void","beast","life","time"]){
 assert.ok(motion.includes(".skill-"+skill+" .cinematicCircle:before"),"Missing arena atmosphere for "+skill);
}
for(const animation of ["arenaDustBurst","elementalFlare","elementalFrost","elementalCrackle","elementalRays","elementalMist","elementalSmoke","elementalDust","elementalBloom","elementalTime"]){
 assert.ok(motion.includes("@keyframes "+animation),"Missing environment animation "+animation);
}
assert.match(motion,/prefers-reduced-motion/,"Environmental effects must respect reduced motion");
assert.match(html,/window\.playBattleSound/,"Environmental combat events must retain sound integration");
console.log("ENVIRONMENT_EFFECTS_INVARIANTS_PASS: dust, fire, ice, lightning, smoke, radiant, illusion, life and time arena effects");
