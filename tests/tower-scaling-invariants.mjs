import {readFileSync} from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const modes=readFileSync("modes.js","utf8"),duel=readFileSync("duel.js","utf8");
const start=modes.indexOf("function buildTowerEnemy("),end=modes.indexOf("function nextTowerFloor(",start);
assert.ok(start>=0&&end>start);
const cards=Array.from({length:5},(_,i)=>({id:"c"+String(i+1).padStart(2,"0"),name:"Enemy "+i,max:10+i,atk:4+i}));
const towerContext={TOWER_BOSSES:{},TOWER_CARDS:[],cardPool:cards,cardById:id=>cards.find(c=>c.id===id),shuffle:a=>[...a],freshCard:c=>({...c,hp:c.max,shield:0,skip:0})};
vm.runInNewContext(modes.slice(start,end)+"\nthis.build=buildTowerEnemy;",towerContext);
const floor1=towerContext.build(1),floor2=towerContext.build(2);
assert.equal(floor1.length,5);assert.equal(floor2.length,5);
for(let i=0;i<5;i++){assert.equal(floor2[i].max,floor1[i].max*3,"tower HP must triple each floor");assert.equal(floor2[i].atk,floor1[i].atk*3,"tower attack must triple each floor");assert.equal(floor2[i].skillPower,floor1[i].skillPower*3,"tower skill power must triple each floor");assert.equal(floor2[i].towerPowerMultiplier,floor1[i].towerPowerMultiplier*3);}
const elements={};const duelContext={TOWER_STATS:{},profile:{freeStats:{},plays:0},state:{round:1,energy:5,player:[],enemy:[]},alive:units=>units.filter(x=>x.hp>0),saveProfile(){},document:{getElementById:id=>elements[id]||=( {})},Math:Object.assign(Object.create(Math),{random:()=>.99})};duelContext.window=duelContext;
vm.runInNewContext(duel,duelContext);
for(let i=0;i<5;i++){const d1=duelContext.getEffectiveCardStats(floor1[i]).def,d2=duelContext.getEffectiveCardStats(floor2[i]).def;assert.equal(d2,d1*3,"tower defense must triple each floor");}
const upgraded=duelContext.getEffectiveCardStats({id:"c01",rpgLevel:3});assert.equal(upgraded.def,16,"player defense rises with RPG level");
const target={id:"c02",hp:100,max:100,atk:4,shield:0};const healer1={id:"c03",hp:5,max:20,atk:4,skillPower:1,ultimateCharge:0};duelContext.state={round:1,energy:5,player:[target],enemy:[healer1]};duelContext.resolveArenaAttack(healer1,target,"enemy");assert.equal(healer1.hp,7,"base skill heal remains at its original value");
const target2={id:"c02",hp:100,max:100,atk:4,shield:0};const healer2={id:"c03",hp:5,max:20,atk:4,skillPower:2,ultimateCharge:0};duelContext.state={round:1,energy:5,player:[target2],enemy:[healer2]};duelContext.resolveArenaAttack(healer2,target2,"enemy");assert.equal(healer2.hp,9,"skill power doubles the healing effect");
assert.match(modes,/Math\.pow\(3,Math\.max\(0,f-1\)\)/);assert.ok((duel.match(/skillScale=Math\.max\(1,Number\(a\.skillPower\)\|\|1\)/g)||[]).length>=3,"main combat, manual duels and auto-resolve all scale skill power");assert.match(duel,/skillPower:p\.skillPower\|\|1/);assert.match(duel,/skillPower:e\.skillPower\|\|1/);
console.log("TOWER_SCALING_PASS: every non-boss enemy has exactly 3x HP, attack, defense and skill power on the next floor; hero defense scales with level.");
