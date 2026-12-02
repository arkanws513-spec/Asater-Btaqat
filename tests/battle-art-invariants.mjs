import fs from "node:fs";
import path from "node:path";
const root=process.cwd();
const required=[
  "assets/world/arena-duel.webp",
  "assets/world/fx-fire.webp",
  "assets/world/fx-ice.webp",
  "assets/world/fx-lightning.webp",
  "assets/world/fx-shadow.webp",
  "assets/world/fx-finisher.webp",
  "assets/cards/c01.webp",
  "assets/cards/t01.webp"
];
for(const f of required){
 const p=path.join(root,f);
 if(!fs.existsSync(p)||fs.statSync(p).size<5000) throw new Error("Missing/empty battle art: "+f);
}
const js=fs.readFileSync(path.join(root,"battle-cinematic.js"),"utf8");
const css=fs.readFileSync(path.join(root,"battle-cinematic.css"),"utf8");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
for(const token of ["assets/cards/","fx-finisher.webp","fx-fire.webp","fx-ice.webp","fx-lightning.webp","fx-shadow.webp","cinematicFx","showBattleCinematic"]) if(!js.includes(token)) throw new Error("Missing cinematic art mapping: "+token);
if(!css.includes("assets/world/arena-duel.webp")) throw new Error("Arena background not integrated");
if(!html.includes("battle-cinematic.js?v=2")||!html.includes("battle-cinematic.css?v=2")) throw new Error("Cinematic cache keys not updated");
console.log("BATTLE_ART_INVARIANTS_PASS: generated arena, player/enemy portraits, five combat VFX assets and cache-busted integration");
