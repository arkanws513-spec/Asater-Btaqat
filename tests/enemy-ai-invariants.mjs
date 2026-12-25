import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";

const source = readFileSync("modes.js", "utf8");
const html = readFileSync("index.html", "utf8");
assert.ok(html.includes('if(window.chooseVirtualBotAction)choice=window.chooseVirtualBotAction(attackers,targets,state.bot||{style:state.mode==="tower"?"tactical":"balanced"},state);'), "enemyAction must use tactical AI for every CPU mode");
assert.ok(html.includes("modes.js?v=18"), "tactical AI cache must be refreshed");
assert.ok(html.includes("const botMemory=virtualBot&&state.botMemory?state.botMemory:null;"), "AI learning must carry across the three battles in one match");
const start = source.indexOf("function botCombatStats(");
const end = source.indexOf("window.makeVirtualBattleDecks=");
const strategy = start >= 0 && end > start ? source.slice(start, end) : "";
assert.ok(strategy.includes("function chooseVirtualBotAction"), "Bot strategy and damage estimator must be present");
assert.match(strategy,/ultimateReady=Number\(attacker\.ultimateCharge\|\|0\)>=100&&!attacker\.ultimateUsed/);
assert.match(strategy,/estimateBotDamage\(enemy,target,living,botTeam\)/);

const profiles = {
  c04: { def: 8, block: 10, dodge: 48 },
  c05: { def: 28, block: 62, dodge: 3 },
  c12: { def: 2, block: 5, dodge: 14 },
  c24: { def: 18, block: 25, dodge: 8 },
  c26: { def: 1, block: 3, dodge: 9 }
};
const context = { window: { getCardBattleProfile: id => profiles[id] || { def: 8, block: 10, dodge: 10 } }, Math };
runInNewContext(strategy + "\nthis.pick=chooseVirtualBotAction; this.skill=botSkillUtility; this.observe=observeBotBattle; this.estimate=estimateBotDamage;", context);
const card = (id, atk, hp, max = hp) => ({ id, atk, hp, max, shield: 0, cost: 1 });
const bot = style => ({ style });

const finisher = card("c04", 3, 3);
const tank = card("c05", 40, 40);
const guarded = card("c01", 10, 30);
const unguarded = card("c10", 10, 30);
const estimateAttacker = card("c26", 12, 20);
const guardedDamage = context.estimate(estimateAttacker, guarded, [guarded], [estimateAttacker]);
const unguardedDamage = context.estimate(estimateAttacker, unguarded, [unguarded], [estimateAttacker]);
assert.ok(guardedDamage < unguardedDamage,
  "AI damage estimates must account for the first-hit guard on c01 so it does not overvalue attacking it");
const lethalAttacker = card("c26", 12, 20);
const chosenLethal = context.pick([lethalAttacker], [finisher, tank], bot("tactical"));
assert.equal(chosenLethal.target, finisher, "Tactical AI should finish a vulnerable target instead of wasting a strike on a tank");
assert.equal(chosenLethal.enemy, lethalAttacker);

const healer = card("c24", 18, 24);
const healthyThreat = card("c12", 12, 25);
const tactical = context.pick([card("c26", 12, 20)], [healer, healthyThreat], bot("tactical"));
assert.equal(tactical.target, healer, "Tactical AI should prioritize support heroes when no immediate kill is available");
const weakenedStriker = card("c12", 12, 22, 25);
const aggressiveFocus = context.pick([card("c26", 12, 20)], [healer, weakenedStriker], bot("aggressive"));
const tacticalFocus = context.pick([card("c26", 12, 20)], [healer, weakenedStriker], bot("tactical"));
assert.equal(aggressiveFocus.target, weakenedStriker, "Aggressive AI should press a weakened damage dealer instead of spending its turn on support");
assert.equal(tacticalFocus.target, healer, "Tactical AI should disrupt a valuable support hero when there is no immediate elimination");

const chargedFinisher = {...card("c26", 12, 20), ultimateCharge: 100};
const ultimateAware = context.pick([chargedFinisher], [card("c12", 42, 42), card("c10", 25, 25)], bot("tactical"));
assert.equal(ultimateAware.target.id, "c10", "Tactical AI must account for a ready ultimate and choose the target it can finish");

const defensive = context.pick([card("c10", 5, 20)], [card("c12", 30, 30), card("c05", 30, 30)], bot("defensive"));
assert.equal(defensive.target.id, "c12", "Defensive AI should remove the strongest opposing threat first");

const heavy = card("c26", 12, 20);
const light = card("c10", 4, 20);
const focus = card("c10", 5, 20);
const aggressive = context.pick([heavy, light], [focus], bot("aggressive"));
assert.equal(aggressive.enemy, heavy, "Aggressive AI should use the stronger available attacker");
for (const style of ["aggressive", "tactical", "defensive", "balanced", "chaotic"]) {
  const action = context.pick([heavy, light], [focus, healer], bot(style));
  assert.ok([heavy, light].includes(action.enemy), style + " must choose a living attacker");
  assert.ok([focus, healer].includes(action.target), style + " must choose a living target");
}

const dead = card("c26", 12, 0);
const live = card("c10", 4, 20);
const target = card("c05", 5, 30);
const aliveOnly = context.pick([dead, live], [target], bot("balanced"));
assert.equal(aliveOnly.enemy, live, "AI must never select a defeated attacker");
assert.equal(aliveOnly.target, target);

const damagedAlly = card("c12", 12, 5, 25);
const healthyAlly = card("c05", 5, 30, 30);
const supportHealer = card("c24", 4, 20, 20);
assert.ok(context.skill(supportHealer, [damagedAlly, healthyAlly], [target]) >= 10,
  "AI must value healing when an ally is badly wounded");
assert.equal(context.skill(supportHealer, [healthyAlly], [target]), 0,
  "AI must not waste a healing skill when its team is already healthy");
const shieldBearer = card("c28", 5, 20, 20);
assert.ok(context.skill(shieldBearer, [damagedAlly, healthyAlly], [target]) > 0,
  "AI must value defensive support when an ally needs protection");
const controlHero = card("c08", 7, 20, 20);
assert.ok(context.skill(controlHero, [controlHero], [card("c12", 20, 20), card("c17", 20, 20)]) > 0,
  "AI must value control effects against vulnerable targets");

const readyHealer = card("c24", 4, 20, 20);
const alreadyUsedWounded = card("c12", 12, 5, 25);
const stateAware = context.pick([readyHealer], [target], bot("tactical"), {enemy:[readyHealer, alreadyUsedWounded]});
assert.equal(stateAware.enemy, readyHealer,
  "AI must evaluate support skills using every living ally, including allies that already acted this round");
assert.equal(context.skill(controlHero, [controlHero], [card("c17", 20, 20)]), 0,
  "AI must not value control against an immune North Star");

const adaptiveState = {
  bot: bot("tactical"), round: 1, matchBattleNumber: 1,
  enemy: [card("c24", 4, 20, 20), card("c28", 5, 20, 20)],
  lastAttack: {side:"player",attacker:"c12",target:"c24",damage:8,type:"normal"}
};
const firstMemory = context.observe(adaptiveState);
assert.equal(firstMemory.playerAttackers.c12, 1, "AI must remember which player hero attacks");
assert.equal(firstMemory.focusReceived.c24, 1, "AI must remember which ally the player focuses");
context.observe(adaptiveState);
assert.equal(firstMemory.observations, 1, "AI must not count the same attack twice");
adaptiveState.matchBattleNumber = 2;
context.observe(adaptiveState);
assert.equal(firstMemory.observations, 2, "AI must count an identical opening attack again in the next battle");
adaptiveState.matchBattleNumber = 1;
adaptiveState.lastAttack = {side:"player",attacker:"c12",target:"c24",damage:9,type:"normal"};
context.observe(adaptiveState);
assert.equal(firstMemory.playerAttackers.c12, 3, "AI must learn repeated attacker preferences across both battle transitions");
const adaptivePick = context.pick([card("c26", 12, 20)], [card("c12", 12, 25), card("c10", 4, 20)], bot("tactical"), adaptiveState);
assert.equal(adaptivePick.target.id, "c12", "AI should adapt and pressure the player's repeatedly used attacker");
const guardedHealer = card("c24", 4, 20, 20);
assert.ok(context.skill(guardedHealer, [guardedHealer, card("c28", 5, 8, 20)], [target], {focusReceived:{c28:4}}) > 0,
  "AI should value healing a repeatedly focused ally");
const empty = context.pick([], [target], bot("balanced"));
assert.equal(empty.enemy, null);
assert.equal(empty.target, null);
console.log("VIRTUAL_BOT_TACTICS_INVARIANTS_PASS");

