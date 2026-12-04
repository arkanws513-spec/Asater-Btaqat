import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const duel=readFileSync("duel.js","utf8");
const html=readFileSync("index.html","utf8");
const elements={};
const sandbox={
 TOWER_STATS:{},
 document:{getElementById:id=>elements[id]||=( {})},
 profile:{freeStats:{atk:999,def:999,block:999,dodge:999}},
 state:{round:1,energy:5,player:[],enemy:[]},
 alive:cards=>cards.filter(x=>x.hp>0),
 saveProfile(){},
 Math:Object.assign(Object.create(Math),{random:()=>0.99})
};
sandbox.window=sandbox;
vm.runInNewContext(duel,sandbox,{filename:"duel.js"});
const extreme={id:"c15",atk:6,hp:40,max:40,_towerBonus:1000};
const capped=sandbox.getEffectiveCardStats(extreme);
assert.equal(capped.def,42,"Defence upgrades must have a hard cap");
assert.equal(capped.block,82,"Block chance must not approach invulnerability");
assert.equal(capped.dodge,68,"Dodge chance must have a counterable ceiling");
assert.equal(capped.atkBonus,18,"Attack upgrades must have a hard cap");
for(let i=1;i<=30;i++){
 const id="c"+String(i).padStart(2,"0");
 assert.ok(sandbox.getCardBattleProfile(id),"Missing battle profile for "+id);
 const stats=sandbox.getEffectiveCardStats({id,atk:8});
 assert.ok(stats.def<=42&&stats.block<=82&&stats.dodge<=68&&stats.atkBonus<=18,"Uncapped combat stat for "+id);
}
assert.match(duel,/if\(a\.id==="c12"\)dmg\+=skill\(4\)/,"High burst card bonus must scale with RPG skill power");
assert.match(duel,/if\(a\.id==="c26"\)dmg\+=skill\(6\)/,"High burst card bonus must scale with RPG skill power");
assert.match(duel,/Math\.random\(\)<\.18/,"Critical-hit chance must be controlled");
assert.match(duel,/&&Math\.random\(\)<\.18\)\{reduced\*=2/,"The duel mini-mode must use the same tuned critical chance");
assert.match(html,/enemyDeckBalanceScore/,"Enemy decks must use a role/counter balance score");
assert.match(html,/hasDefense/,"Enemy formations must include defensive answers");
assert.match(html,/hasSupport/,"Enemy formations must include support answers");
assert.match(html,/hasControl/,"Enemy formations must include control answers");
console.log("CARD_BALANCE_INVARIANTS_PASS: capped stat stacking, tuned burst damage, critical rate and 30-card profile coverage");
