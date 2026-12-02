import fs from "node:fs";
import path from "node:path";
const files=["assets/world/arena-duel.webp","assets/world/battle-impact-fire.webp","assets/world/battle-impact-ice.webp","assets/world/battle-impact-lightning.webp","assets/world/battle-impact-shadow.webp","assets/cards/c01.webp","assets/cards/t01.webp"];
for(const f of files){const p=path.join(process.cwd(),f);if(!fs.existsSync(p)||fs.statSync(p).size<5000)throw Error("Missing generated battle art: "+f);}
const js=fs.readFileSync("battle-cinematic.js","utf8"),css=fs.readFileSync("battle-cinematic.css","utf8"),html=fs.readFileSync("index.html","utf8");
for(const t of ["battle-impact-fire.webp","battle-impact-ice.webp","battle-impact-lightning.webp","battle-impact-shadow.webp","cinematicEnemyTeam","cinematicPlayerTeam","assets/cards/"])if(!js.includes(t))throw Error("JS integration missing "+t);
for(const t of ["assets/world/arena-duel.webp",".cinematicTeams",".enemySide",".playerSide","cinematicFxBurst"])if(!css.includes(t))throw Error("CSS integration missing "+t);
if(!html.includes("battle-cinematic.js?v=3")||!html.includes("battle-cinematic.css?v=3"))throw Error("cache keys not updated");
console.log("GENERATED_BATTLE_ART_INTEGRATION_PASS");
