import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const html=readFileSync("index.html","utf8"),css=readFileSync("battle-stage.css","utf8"),stage=readFileSync("battle-stage.js","utf8");
const start=html.indexOf("const RPG_MAX_LEVEL="),end=html.indexOf("function discover(",start);
assert.ok(start>=0&&end>start);
const context={profile:{cardProgress:{},rpgProgress:{},mainHero:{name:"البطل",xp:0,level:1}},state:{mode:"normal",player:[{id:"main-hero"},{id:"c01"},{id:"c02"}],enemy:[{id:"c03"}]},saveProfile(){}};
vm.runInNewContext(html.slice(start,end)+"\nthis.info=rpgProgressInfo;this.add=addRpgXP;this.grant=grantBattleRpgXP;this.required=rpgRequiredForLevel;this.total=rpgTotalXPForLevel;this.migrate=migrateRpgProfile;",context);
context.profile=context.migrate(context.profile);
for(let i=1;i<=30;i++){const id="c"+String(i).padStart(2,"0");assert.equal(context.info(id).level,1);assert.equal(context.info(id).health,10);}
assert.equal(context.info("main-hero").health,10);
assert.equal(context.required(1),100);assert.equal(context.required(2),131);assert.equal(context.required(3),165);assert.equal(context.info("main-hero").maxLevel,50);
context.grant(true);assert.equal(context.info("c01").xp,0,"ordinary match wins must not grant RPG XP");
context.state={mode:"tower",player:[{id:"main-hero"},{id:"c01"},{id:"c02"}],enemy:[{id:"c03"}]};context.grant(false);assert.equal(context.info("c01").xp,0,"tower losses must grant no RPG XP");
context.state={mode:"tower",player:[{id:"main-hero"},{id:"c01"},{id:"c02"}],enemy:[{id:"c03"}]};context.grant(true);
for(const id of ["main-hero","c01","c02"])assert.equal(context.info(id).xp,30,"every participating player hero gets tower victory XP");
assert.equal(context.info("c03").xp,0,"enemy heroes never receive player XP");context.grant(true);assert.equal(context.info("c01").xp,30,"one-time guard prevents duplicate rewards");
context.profile.rpgProgress.c01={xp:0,level:1};
context.add("c01",100);let p=context.info("c01");assert.equal(p.level,2);assert.equal(p.health,12);assert.equal(p.attackBonus,1);assert.equal(p.defenseBonus,1);assert.equal(p.skillPower,1.025);assert.equal(p.needed,131);assert.equal(p.next,0);
context.add("c01",131);p=context.info("c01");assert.equal(p.level,3);assert.equal(p.health,14);assert.equal(p.attackBonus,2);assert.equal(p.defenseBonus,2);assert.equal(p.skillPower,1.05);assert.equal(p.needed,165);assert.equal(p.next,0);
context.profile.rpgProgress.legacy={xp:400,level:3};const migrated=context.migrate({rpgProgress:{legacy:context.profile.rpgProgress.legacy},mainHero:{name:"قديم",xp:0,level:1}});context.profile.rpgProgress=migrated.rpgProgress;const migratedInfo=context.info("legacy");assert.equal(migratedInfo.level,3,"existing heroes must retain their old level on migration");assert.equal(migratedInfo.xp,context.total(3));assert.equal(migratedInfo.needed,165);context.profile.rpgProgress.legacyProgress={xp:475,level:3};const progressMigration=context.migrate({rpgProgress:{legacyProgress:context.profile.rpgProgress.legacyProgress},mainHero:{name:"قديم",xp:0,level:1}});context.profile.rpgProgress.legacyProgress=progressMigration.rpgProgress.legacyProgress;const migratedProgress=context.info("legacyProgress");assert.equal(migratedProgress.level,3);assert.ok(migratedProgress.next>0&&migratedProgress.next<migratedProgress.needed);
assert.match(html,/state\.mode!=="tower"\|\|!win/);assert.match(html,/Math\.min\(RPG_MAX_LEVEL/);assert.match(html,/unit\.atk=unit\.baseAtk\+progress\.attackBonus/);assert.match(html,/skillPower:progress\.skillPower/);
assert.match(html,/rpgLevelTag/);assert.match(html,/handRpgLevel/);assert.match(css,/rpgLevelTag/);assert.match(css,/evo-level-/);assert.match(stage,/fighterEvolution/);
console.log("RPG_PROGRESSION_PASS: 30 heroes start Lv1/10 HP; tower victories only grant XP; capped smooth XP curve; HP/attack/defense/skills scale; legacy levels migrate; loss/ordinary battles give no XP.");

