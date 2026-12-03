import fs from "node:fs";
import path from "node:path";
const files=["assets/battle/classic-sand-arena.webp","assets/battle/fx/impact-fire.webp","assets/battle/fx/impact-ice.webp","assets/battle/fx/impact-lightning.webp","assets/battle/fx/impact-shadow.webp","assets/cards/c01.webp","assets/cards/t01.webp"];
for(const f of files){const p=path.join(process.cwd(),f);if(!fs.existsSync(p)||fs.statSync(p).size<5000)throw Error("Missing generated battle art: "+f);}
const js=fs.readFileSync("battle-cinematic.js","utf8"),css=fs.readFileSync("battle-cinematic.css","utf8"),motion=fs.readFileSync("battle-motion.css","utf8"),stageCss=fs.readFileSync("battle-stage.css","utf8"),html=fs.readFileSync("index.html","utf8");
for(const t of ["impact-fire.webp","impact-ice.webp","impact-lightning.webp","impact-shadow.webp","cinematicEnemyTeam","cinematicPlayerTeam","assets/cards/","assets/battle/characters/"])if(!js.includes(t))throw Error("JS integration missing "+t);
for(const t of ["assets/world/arena-duel.webp",".cinematicTeams",".enemySide",".playerSide","cinematicFxBurst"])if(!css.includes(t))throw Error("CSS integration missing "+t);
if(!stageCss.includes("assets/battle/classic-sand-arena.webp")||!motion.includes("assets/battle/classic-sand-arena.webp")||!html.includes("battle-cinematic.js?v=6")||!html.includes("battle-cinematic.css?v=3"))throw Error("battle stage/cinematic cache or art references missing");
console.log("GENERATED_BATTLE_ART_INTEGRATION_PASS: classic arena background, transparent fighter sprites, combat effects and cinematic assets");