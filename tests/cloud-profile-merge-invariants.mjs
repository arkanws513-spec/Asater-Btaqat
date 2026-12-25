import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function mergeCloudProfiles(");
const end=html.indexOf("async function finishCloudLogin(",start);
assert.ok(start>=0&&end>start,"cloud profile merge helper must exist");
const context={};
const helpersStart=html.indexOf("const RPG_MAX_LEVEL=");
const helpersEnd=html.indexOf("profile=migrateRpgProfile(profile);",helpersStart);
assert.ok(helpersStart>=0&&helpersEnd>helpersStart,"RPG migration helpers must exist before profile merge runs");
vm.runInNewContext(html.slice(helpersStart,helpersEnd)+"\n"+html.slice(start,end)+"\nthis.merge=mergeCloudProfiles;",context);
const merge=context.merge;

const local={
  xp:450,level:4,wins:8,matches:12,plays:35,kills:19,questWins:3,
  unlocked:["c01","c02"],towerOwned:["t01"],deckIds:["c01","c02","c03","c04"],
  mainHero:{name:"Hero Local",xp:700,level:3},
  rpgProgress:{c01:{xp:800,level:3},c02:{xp:30,level:1}},
  cardProgress:{c01:{xp:220,level:2}},
  freeStats:{atk:3,def:1}
};
const emptyCloud=merge(local,{});
assert.equal(emptyCloud.xp,450,"empty cloud profile must not erase local XP");
assert.equal(emptyCloud.wins,8,"empty cloud profile must not erase local wins");
assert.deepEqual(Array.from(emptyCloud.unlocked),["c01","c02"]);
assert.deepEqual(Array.from(emptyCloud.deckIds),local.deckIds);
assert.equal(emptyCloud.mainHero.xp,286,"legacy hero XP must be translated to the new smooth curve");
assert.equal(emptyCloud.rpgProgress.c01.xp,304,"legacy card XP must be translated to the new smooth curve");

const cloud={
  xp:600,level:5,wins:10,losses:2,matches:15,unlocked:["c02","c03"],
  towerOwned:["t02"],deckIds:["c05","c06","c07","c08"],
  mainHero:{name:"Hero Cloud",xp:500,level:2},
  rpgProgress:{c01:{xp:500,level:2},c03:{xp:900,level:3}},
  cardProgress:{c01:{xp:300,level:3}},
  freeStats:{atk:1,def:4,block:2}
};
const merged=merge(local,cloud);
assert.equal(merged.xp,600,"highest account XP must survive");
assert.equal(merged.wins,10);
assert.equal(merged.losses,2);
assert.deepEqual(Array.from(merged.unlocked),["c01","c02","c03"]);
assert.deepEqual(Array.from(merged.towerOwned),["t01","t02"]);
assert.deepEqual(Array.from(merged.deckIds),cloud.deckIds,"valid cloud deck remains preferred");
assert.equal(merged.mainHero.xp,286,"higher local main-hero progress must survive migration");
assert.equal(merged.mainHero.name,"Hero Local","name follows the progress source");
assert.equal(merged.rpgProgress.c01.xp,304,"per-card RPG progress must never move backwards");
assert.equal(merged.rpgProgress.c03.xp,323,"cloud-only card progress must be retained after curve migration");
assert.equal(merged.cardProgress.c01.xp,300,"card evolution progress must retain the highest XP");
assert.equal(merged.freeStats.atk,3);
assert.equal(merged.freeStats.def,4);
assert.equal(merged.freeStats.block,2);

const malformed=merge({unlocked:"bad",rpgProgress:null,freeStats:null},{unlocked:["c04"],rpgProgress:{},freeStats:{}});
assert.deepEqual(Array.from(malformed.unlocked),["c04"]);
assert.equal(malformed.freeStats.atk,0);
console.log("CLOUD_PROFILE_MERGE_PASS: empty cloud rows preserve local saves; cloud/local progress merges monotonically without losing unlocks, deck, tower, hero or card XP.");

