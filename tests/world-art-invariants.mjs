import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const root=process.cwd(),world=join(root,"assets","world");
const realms=["dawn","ember","frost","verdant","storm","shadow","abyss","sands","celestial","dragon"];
const names=["opening","home","arena","tower","menu",...realms.map((n,i)=>"realm-"+String(i+1).padStart(2,"0")+"-"+n),"fx-fire","fx-ice","fx-lightning","fx-shadow","fx-finisher"];
for(const name of names){
 const file=join(world,name+".webp");
 assert.ok(existsSync(file),"Missing world art: "+name);
 assert.ok(statSync(file).size>10000,"World art too small: "+name);
 const bytes=readFileSync(file);
 assert.equal(bytes.subarray(0,4).toString("ascii"),"RIFF","Invalid WebP RIFF header: "+name);
 assert.equal(bytes.subarray(8,12).toString("ascii"),"WEBP","Invalid WebP format: "+name);
}
const html=readFileSync(join(root,"index.html"),"utf8");
const worldCss=readFileSync(join(root,"world-art.css"),"utf8");
const duelJs=readFileSync(join(root,"duel.js"),"utf8");
const duelCss=readFileSync(join(root,"duel.css"),"utf8");
const modes=readFileSync(join(root,"modes.js"),"utf8");
assert.match(html,/world-art\.css/);
assert.match(html,/cinematicIntro/);
assert.match(html,/introEnter/);
assert.match(html,/assets\/cards\/'\+u\.id\+'\.webp/,"Battlefield must load generated card art");
assert.match(html,/unitPortrait/,"Missing battlefield card portraits");
assert.match(html,/handPortrait/,"Missing hand card portraits");
for(const n of ["opening","home","arena","tower","menu"])assert.ok(worldCss.includes("assets/world/"+n+".webp"),"Missing screen art: "+n);
for(let i=1;i<=10;i++)assert.ok(worldCss.includes("realm-"+String(i).padStart(2,"0")+"-"),"Missing realm CSS: "+i);
for(const e of ["fire","ice","lightning","shadow","finisher"]){
 assert.ok(duelJs.includes("'"+e+"'"),"Missing combat logic: "+e);
 assert.ok(duelCss.includes("assets/world/fx-"+e+".webp"),"Missing combat VFX CSS: "+e);
}
assert.match(duelJs,/t\.hp<=0\?'finisher'/);
assert.match(duelJs,/assets\/cards\/.*u\.id/,"Duel must render real card portraits");
assert.match(duelCss,/\.duelPortrait/,"Missing portrait presentation");
assert.match(duelCss,/attackingPlayer/,"Missing player attack motion");
assert.match(duelCss,/attackingEnemy/,"Missing enemy attack motion");
assert.match(duelCss,/impactHeavy/,"Missing cinematic impact camera");
assert.match(duelJs,/finisherName/,"Finisher must identify the winning card");
assert.match(duelJs,/الضربة القاضية/,"Finisher must show a dedicated victory strike title");
assert.match(duelJs,/finisherScene/,"Finisher must activate its own cinematic scene state");
assert.match(duelCss,/finisherTitleIn/,"Missing animated finisher title");
assert.match(duelCss,/finisherVignette/,"Missing finisher cinematic lighting");
assert.match(modes,/REALM_NAMES/);
assert.match(modes,/towerPortrait/,"Deck builder must show generated portraits");
assert.match(html,/collectionPortrait/,"Collection must show generated portraits");
assert.match(html,/detailPortrait/,"Card inspection must show full artwork");
assert.match(modes,/towerScreen\.dataset\.realm/);
console.log("World art integration passed: "+names.length+" optimized images, intro, home, menu, arena, 10 tower realms and 5 combat effects.");
