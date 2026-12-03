import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const modes=fs.readFileSync("modes.js","utf8");
const html=fs.readFileSync("index.html","utf8");
const stage=fs.readFileSync("battle-stage.js","utf8");
const motion=fs.readFileSync("battle-motion.js","utf8");
const duel=fs.readFileSync("duel.js","utf8");
for(const floor of [5,10,15,20,30,40,50])assert.match(modes,new RegExp(floor+':\\{name:'),"Missing named tower boss at floor "+floor);
assert.match(modes,/bossSkillStyle/,"Bosses need element-specific skill styles");
assert.match(modes,/c\.isBoss=true/,"The lead boss must be marked as a boss unit");
assert.match(modes,/bossName:boss\?\.name/,"Tower state must carry the boss identity");
assert.match(modes,/احذر مهارته الخاصة/,"Boss floors must announce their signature ability");
assert.match(stage,/unit\.isBoss&&unit\.bossSprite/,"Bosses need their own arena sprite");
assert.match(stage,/bossFighter/,"Bosses need a distinct stage presentation");
assert.match(motion,/bossEncounter/,"Boss battles need a dedicated cinematic atmosphere");

const elements={};
const sandbox={
 TOWER_STATS:{t15:{rank:"Boss",def:0,block:0,dodge:0,special:"Dragon"}},
 document:{getElementById:id=>elements[id]||=( {})},
 profile:{freeStats:{}},
 state:{round:2,energy:5,player:[],enemy:[]},
 alive:cards=>cards.filter(x=>x.hp>0),
 saveProfile(){},
 Math:Object.assign(Object.create(Math),{random:()=>0.99})
};
sandbox.window=sandbox;
vm.runInNewContext(duel,sandbox,{filename:"duel.js"});
const unit=(id,hp=50)=>({id,name:id,hp,max:hp,atk:4,cost:1,shield:0,skip:0,atkDebuff:0});
const boss=(skill)=>({...unit("t15",100),hp:90,atk:20,isBoss:true,bossTitle:"اختبار الزعيم",bossSkill:skill,bossSkillName:"المهارة الكبرى",bossSkillRound:0});
const dragon=boss("dragon"),victim=unit("c01",60),splash=unit("c02",30);
sandbox.state={round:2,energy:5,player:[victim,splash],enemy:[dragon]};
const hit=sandbox.resolveArenaAttack(dragon,victim,"enemy");
assert.equal(hit.bossSkill,true,"Boss skill should activate on its special round");
assert.equal(hit.bossSkillName,"المهارة الكبرى");
assert.ok(victim.hp<60,"Boss attack must damage its selected target");
assert.equal(splash.hp,25,"Dragon boss must damage the rest of the team");
assert.equal(dragon.hp,95,"Dragon boss must recover health after its special attack");
assert.equal(dragon.bossSkillRound,2);
const repeated=sandbox.resolveArenaAttack(dragon,victim,"enemy");
assert.equal(repeated.bossSkill,false,"A boss skill must not repeat twice in one round");

const frost=boss("frost"),immune=unit("c17",50);
sandbox.state={round:2,energy:5,player:[immune],enemy:[frost]};
const frostHit=sandbox.resolveArenaAttack(frost,immune,"enemy");
assert.equal(frostHit.bossSkill,true);
assert.equal(immune.skip||0,0,"The slow-immune hero must resist the frost boss control effect");

const guardian=boss("guardian"),dummy=unit("c02",50);
sandbox.state={round:2,energy:5,player:[dummy],enemy:[guardian]};
sandbox.resolveArenaAttack(guardian,dummy,"enemy");
assert.equal(guardian.shield,12,"Guardian boss must raise its shield");

console.log("TOWER_BOSS_INVARIANTS_PASS: seven named milestone bosses, unique arena presentation, rotating signature skills, splash damage, healing, shields and control immunity");
