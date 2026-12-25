import {readFileSync} from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const modes=readFileSync("modes.js","utf8"),duel=readFileSync("duel.js","utf8");
const start=modes.indexOf("function towerPowerMultiplier("),end=modes.indexOf("function nextTowerFloor(",start);
assert.ok(start>=0&&end>start);
const cards=Array.from({length:5},(_,i)=>({id:"c"+String(i+1).padStart(2,"0"),name:"Enemy "+i,max:10+i,atk:4+i}));
const towerCards=Array.from({length:15},(_,i)=>({id:"t"+String(i+1).padStart(2,"0"),name:"Tower Enemy "+i,max:20+i,atk:5+i}));
const bosses={50:{cardId:"t15",hp:2.6,atk:7}};
const towerContext={TOWER_BOSSES:bosses,TOWER_CARDS:towerCards,cardPool:cards,cardById:id=>towerCards.find(c=>c.id===id)||cards.find(c=>c.id===id),shuffle:a=>[...a],freshCard:c=>({...c,hp:c.max,shield:0,skip:0})};
vm.runInNewContext(modes.slice(start,end)+"\nthis.build=buildTowerEnemy;",towerContext);
const floor1=towerContext.build(1),floor2=towerContext.build(2),floor49=towerContext.build(49),floor50=towerContext.build(50);
assert.equal(floor1.length,5);assert.equal(floor2.length,5);assert.equal(floor49.length,5);assert.equal(floor50.length,5);
assert.equal(towerContext.towerPowerMultiplier(1),1,"first floor must use the baseline enemy power");
assert.equal(towerContext.towerPowerMultiplier(2),1.08,"enemy power must rise by eight percentage points per floor");
assert.equal(towerContext.towerPowerMultiplier(50),4.92,"last floor must remain finite and match the displayed estimate");
assert.equal(towerContext.towerPowerMultiplier(0),1,"invalid low floors must clamp to the baseline");
assert.equal(towerContext.towerPowerMultiplier(100),4.92,"floors above the tower must clamp to the final difficulty");
for(let i=0;i<5;i++){
 assert.equal(floor1[i].max,cards[i].max,"first-floor HP must match the card baseline");
 assert.equal(floor2[i].max,Math.round(cards[i].max*1.08),"second-floor HP must use the linear difficulty curve");
 assert.equal(floor2[i].atk,Math.round(cards[i].atk*1.08),"second-floor attack must use the linear difficulty curve");
 assert.equal(floor2[i].skillPower,1.08,"second-floor skill power must use the linear difficulty curve");
 assert.equal(floor49[i].max,Math.round(cards[i].max*4.84),"non-boss HP must stay within the intended difficulty range");
}
const finalBoss=floor50[0],finalBossBase=towerCards[14];
assert.equal(finalBoss.max,Math.round(finalBossBase.max*(4.92+1.6)),"boss health bonus must add to, not multiply, the floor curve");
assert.equal(finalBoss.atk,Math.round(finalBossBase.atk*4.92+7),"boss attack bonus must add to, not multiply, the floor curve");
const elements={};const duelContext={TOWER_STATS:{},profile:{freeStats:{},plays:0},state:{round:1,energy:5,player:[],enemy:[]},alive:units=>units.filter(x=>x.hp>0),saveProfile(){},document:{getElementById:id=>elements[id]||=( {})},Math:Object.assign(Object.create(Math),{random:()=>.99})};duelContext.window=duelContext;
vm.runInNewContext(duel,duelContext);
for(let i=0;i<5;i++){const baseDef=duelContext.getEffectiveCardStats({...floor1[i],towerPowerMultiplier:undefined}).def;const d2=duelContext.getEffectiveCardStats(floor2[i]).def;assert.equal(d2,Math.round(baseDef*1.08),"tower defense must follow the same linear difficulty curve");}
const upgraded=duelContext.getEffectiveCardStats({id:"c01",rpgLevel:3});assert.equal(upgraded.def,16,"player defense rises with RPG level");
const target={id:"c02",hp:100,max:100,atk:4,shield:0};const healer1={id:"c03",hp:5,max:20,atk:4,skillPower:1,ultimateCharge:0};duelContext.state={round:1,energy:5,player:[target],enemy:[healer1]};duelContext.resolveArenaAttack(healer1,target,"enemy");assert.equal(healer1.hp,7,"base skill heal remains at its original value");
const target2={id:"c02",hp:100,max:100,atk:4,shield:0};const healer2={id:"c03",hp:5,max:20,atk:4,skillPower:2,ultimateCharge:0};duelContext.state={round:1,energy:5,player:[target2],enemy:[healer2]};duelContext.resolveArenaAttack(healer2,target2,"enemy");assert.equal(healer2.hp,9,"skill power doubles the healing effect");
assert.match(modes,/return 1\+\(floor-1\)\*0\.08/);assert.ok((duel.match(/skillScale=Math\.max\(1,Number\(a\.skillPower\)\|\|1\)/g)||[]).length>=3,"main combat, manual duels and auto-resolve all scale skill power");assert.match(duel,/skillPower:p\.skillPower\|\|1/);assert.match(duel,/skillPower:e\.skillPower\|\|1/);
console.log("TOWER_SCALING_PASS: enemy stats follow a bounded linear curve and match the displayed floor estimate.");
