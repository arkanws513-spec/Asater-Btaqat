import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";

const source = readFileSync("modes.js", "utf8");
const html = readFileSync("index.html", "utf8");
assert.ok(html.includes('if(window.chooseVirtualBotAction)choice=window.chooseVirtualBotAction(attackers,targets,state.bot||{style:state.mode==="tower"?"tactical":"balanced"});'), "enemyAction must use tactical AI for every CPU mode");
const start = source.indexOf("function botCombatStats(");
const end = source.indexOf("window.makeVirtualBattleDecks=");
const strategy = start >= 0 && end > start ? source.slice(start, end) : "";
assert.ok(strategy.includes("function chooseVirtualBotAction"), "Bot strategy and damage estimator must be present");

const profiles = {
  c04: { def: 8, block: 10, dodge: 48 },
  c05: { def: 28, block: 62, dodge: 3 },
  c12: { def: 2, block: 5, dodge: 14 },
  c24: { def: 18, block: 25, dodge: 8 },
  c26: { def: 1, block: 3, dodge: 9 }
};
const context = { window: { getCardBattleProfile: id => profiles[id] || { def: 8, block: 10, dodge: 10 } }, Math };
runInNewContext(strategy + "\nthis.pick=chooseVirtualBotAction;", context);
const card = (id, atk, hp, max = hp) => ({ id, atk, hp, max, shield: 0, cost: 1 });
const bot = style => ({ style });

const finisher = card("c04", 3, 3);
const tank = card("c05", 40, 40);
const lethalAttacker = card("c26", 12, 20);
const chosenLethal = context.pick([lethalAttacker], [finisher, tank], bot("tactical"));
assert.equal(chosenLethal.target, finisher, "Tactical AI should finish a vulnerable target instead of wasting a strike on a tank");
assert.equal(chosenLethal.enemy, lethalAttacker);

const healer = card("c24", 18, 24);
const healthyThreat = card("c12", 12, 25);
const tactical = context.pick([card("c26", 12, 20)], [healer, healthyThreat], bot("tactical"));
assert.equal(tactical.target, healer, "Tactical AI should prioritize support heroes when no immediate kill is available");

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
const empty = context.pick([], [target], bot("balanced"));
assert.equal(empty.enemy, null);
assert.equal(empty.target, null);
console.log("VIRTUAL_BOT_TACTICS_INVARIANTS_PASS");
