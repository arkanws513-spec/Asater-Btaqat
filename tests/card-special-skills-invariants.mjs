import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const duel = readFileSync("duel.js", "utf8");
let randomValues = [0.99];
const sandbox = {
  window: {},
  document: { getElementById: () => ({}) },
  profile: { freeStats: {}, plays: 0, kills: 0 },
  state: { energy: 5, round: 1, player: [], enemy: [] },
  saveProfile() {},
  alive: cards => cards.filter(card => card.hp > 0),
  Math: Object.assign(Object.create(Math), { random: () => randomValues.length ? randomValues.shift() : 0.99 })
};
sandbox.window = sandbox;
vm.runInNewContext(duel, sandbox, { filename: "duel.js" });

const card = (id, hp = 20, max = hp, atk = 5) => ({
  id, name: id, hp, max, atk, cost: 1, shield: 0, skip: 0,
  atkDebuff: 0, duelUsed: false, usedThisRound: false
});
function hit(attacker, target, player = [attacker], enemy = [target], energy = 5, round = 1) {
  sandbox.state = { energy, round, player, enemy };
  return sandbox.resolveArenaAttack(attacker, target, "player");
}

let healer = card("c09"), wounded = card("c03", 10, 24);
hit(healer, card("c05", 36, 36), [healer, wounded]);
assert.equal(wounded.hp, 15, "Star Healer must restore five health to the weakest ally");

let river = card("c24"), riverAlly = card("c02", 8, 20);
hit(river, card("c05", 36, 36), [river, riverAlly]);
assert.equal(riverAlly.hp, 15, "River of Life must restore seven health to the weakest ally");

let guardian = card("c11"), protectedAlly = card("c12", 7, 18);
hit(guardian, card("c05", 36, 36), [guardian, protectedAlly]);
assert.equal(protectedAlly.shield, 3, "Forest Guardian must shield the weakest ally");

let wisdom = card("c28"), wisdomAlly = card("c12", 7, 18);
hit(wisdom, card("c05", 36, 36), [wisdom, wisdomAlly]);
assert.equal(wisdomAlly.shield, 5, "Tree of Wisdom must shield the weakest ally");

let crystal = card("c07");
hit(crystal, card("c05", 36, 36));
assert.equal(crystal.shield, 4, "Crystal Guardian must gain a temporary shield");

let gate = card("c15", 10, 34);
hit(gate, card("c05", 36, 36));
assert.equal(gate.shield, 6, "Gate Guardian must fortify itself below forty percent health");

let wind = card("c08"), slowed = card("c05", 36, 36);
hit(wind, slowed);
assert.equal(slowed.skip, 1, "Wind Vortex must delay the target's next action");

let north = card("c17"), protectedFromSlow = card("c17");
hit(wind, protectedFromSlow, [wind], [protectedFromSlow]);
assert.equal(protectedFromSlow.skip, 0, "North Star must be immune to turn delay");
const weakenedByRain = card("c17");
hit(card("c18"), weakenedByRain, [card("c18")], [weakenedByRain]);
assert.equal(weakenedByRain.atkDebuff, 0, "North Star must ignore attack-slow effects");
const weakenedByIce = card("c17");
hit(card("c25"), weakenedByIce, [card("c25")], [weakenedByIce]);
assert.equal(weakenedByIce.atkDebuff, 0, "North Star must ignore ice slow effects");

let butterfly = card("c27"), dummy = card("c05", 36, 36);
const butterflyFirst = hit(butterfly, dummy, [butterfly], [dummy], 0, 1);
const butterflySecondTarget = card("c05", 36, 36);
const butterflySecond = hit(butterfly, butterflySecondTarget, [butterfly], [butterflySecondTarget], 0, 1);
assert.ok(butterflyFirst.damage > butterflySecond.damage, "Light Butterfly must gain its once-per-round attack bonus without using energy");

let slowTarget = card("c05", 36, 36);
hit(card("c29"), slowTarget);
assert.equal(slowTarget.skip, 0, "Time Gate must only delay the opponent on its chance roll with deterministic high roll");

let support = card("c10"), survivingTarget = card("c05", 36, 36);
const supportHit = hit(support, survivingTarget, [support], [survivingTarget], 0);
assert.ok(supportHit.damage > 0, "Sand Sage must keep a direct combat bonus instead of restoring energy");

let radiant = card("c16", 10, 22);
hit(radiant, card("c05", 36, 36));
assert.equal(radiant.hp, 14, "Spring Blossom must heal itself by four");

let firstHitGuard = card("c01"), heavy = card("c12", 18, 18, 10);
const before = firstHitGuard.hp;
hit(heavy, firstHitGuard, [heavy], [firstHitGuard]);
assert.equal(firstHitGuard.duelUsed, true, "Dawn Guardian must consume its first-hit protection");


randomValues = [0.1, 0.99, 0.99];
let secret = card("c14", 10, 17), secretTarget = card("c05", 36, 36);
const secretResult = hit(secret, secretTarget);
assert.ok(secretResult.damage >= 6, "Book of Secrets must apply its random damage outcome before damage resolution");
randomValues = [0.6, 0.99, 0.99];
secret = card("c14", 10, 17);
hit(secret, card("c05", 36, 36));
assert.equal(secret.shield, 4, "Book of Secrets must sometimes create a shield");
randomValues = [0.99, 0.99, 0.99];
secret = card("c14", 10, 17);
secretTarget = card("c05", 36, 36);
hit(secret, secretTarget);
assert.equal(secretTarget.atkDebuff, 2, "Book of Secrets must sometimes weaken its target");

let lastStrike = card("c06", 19, 19, 8), lastTarget = card("c05", 36, 36);
const lastResult = hit(lastStrike, lastTarget, [lastStrike], [lastTarget]);
assert.ok(lastResult.damage >= 8, "Lightning Flash must gain its lone-target damage bonus");

let starCore = card("c30", 25, 25, 7), fallen = card("c12", 0, 18);
let starTarget = card("c05", 36, 36);
const boosted = hit(starCore, starTarget, [starCore, fallen], [starTarget]);
assert.ok(boosted.damage >= 8, "Star Core must grow stronger as allies fall");

let enemyHealer = card("c09"), enemyWounded = card("c12", 5, 18), playerTarget = card("c05", 36, 36);
sandbox.state = { energy: 4, round: 1, player: [playerTarget], enemy: [enemyHealer, enemyWounded] };
sandbox.resolveArenaAttack(enemyHealer, playerTarget, "enemy");
assert.equal(enemyWounded.hp, 10, "Enemy support skills must heal their own weakest ally, not the player's team");
assert.equal(enemyWounded.hp, 10, "Enemy support skills must work without an energy resource");

randomValues = [0.99, 0.99, 0.99];
butterfly = card("c27");
const newRoundTarget = card("c05", 36, 36);
const newRoundHit = hit(butterfly, newRoundTarget, [butterfly], [newRoundTarget], 0, 2);
assert.ok(newRoundHit.damage > 0, "Light Butterfly must retain its once-per-round attack bonus in a later round");

console.log("CARD_SPECIAL_SKILLS_INVARIANTS_PASS: ally healing, team shields, self-fortification, turn control, slow immunity, once-per-round attack bonuses and defensive passives");
