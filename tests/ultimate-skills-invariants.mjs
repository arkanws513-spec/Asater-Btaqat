import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const duel = readFileSync("duel.js", "utf8");
const html = readFileSync("index.html", "utf8");
const cinematic = readFileSync("battle-cinematic.js", "utf8");
const stageCss = readFileSync("battle-stage.css", "utf8");
const cinematicCss = readFileSync("battle-cinematic.css", "utf8");
let random = [0.99, 0.99, 0.99, 0.99];
const elements = {};
const sandbox = {
  window: {},
  document: { getElementById: id => elements[id] ||= {} },
  profile: { freeStats: {}, plays: 0, kills: 0 },
  state: { energy: 5, round: 1, player: [], enemy: [] },
  saveProfile() {},
  alive: cards => cards.filter(card => card.hp > 0),
  Math: Object.assign(Object.create(Math), { random: () => random.length ? random.shift() : 0.99 })
};
sandbox.window = sandbox;
vm.runInNewContext(duel, sandbox, { filename: "duel.js" });

const card = (id, charge = 0) => ({
  id, name: id, hp: 30, max: 30, atk: 8, cost: 1, shield: 0,
  ultimateCharge: charge, ultimateUsed: false, duelUsed: false
});
const attacker = card("c02");
const target = card("c05");
sandbox.state = { energy: 5, round: 1, player: [attacker], enemy: [target] };
const normal = sandbox.resolveArenaAttack(attacker, target, "player");
assert.equal(attacker.ultimateCharge, 35, "A normal attack must charge the hero's ultimate by 35 points");
assert.equal(attacker.ultimateUsed, false, "A normal attack must not consume the ultimate");

const finisher = card("c12", 100);
const victim = card("c05");
sandbox.state = { energy: 5, round: 1, player: [finisher], enemy: [victim] };
const ultimate = sandbox.resolveArenaAttack(finisher, victim, "player", { ultimate: true });
assert.ok(ultimate && ultimate.ultimate, "A fully charged hero must execute a marked ultimate");
assert.ok(ultimate.damage > 0, "An ultimate must deal combat damage");
assert.equal(finisher.ultimateCharge, 0, "An ultimate must consume the hero's charge");
assert.equal(finisher.ultimateUsed, true, "An ultimate may be used only once per battle");
assert.equal(sandbox.resolveArenaAttack(finisher, victim, "player", { ultimate: true }), null,
  "A hero must not execute a second ultimate in the same battle");

const uncharged = card("c26", 65);
sandbox.state = { energy: 5, round: 1, player: [uncharged], enemy: [card("c05")] };
assert.equal(sandbox.resolveArenaAttack(uncharged, sandbox.state.enemy[0], "player", { ultimate: true }), null,
  "An ultimate must be rejected before full charge");

assert.match(html, /id="ultimateAction"/, "The battle screen must expose a mobile-friendly ultimate control");
assert.match(html, /function playUltimate\(/, "The player must have a dedicated ultimate action path");
assert.match(html, /if\(state\.ultimateMode\)playUltimate/, "Target selection must route armed ultimates to the ultimate resolver");
assert.match(html, /useUltimate=\(a\.ultimateCharge\|\|0\)>=100/, "CPU heroes must also use charged ultimates");
assert.match(cinematic, /ultimateScene/, "Ultimate attacks must trigger their own cinematic state");
assert.match(cinematicCss, /\.ultimateScene \.cinematicFrame/, "Ultimate cinematics must have a distinct visual treatment");
assert.match(stageCss, /\.ultimateAction\.ready/, "A charged ultimate must be clearly visible on mobile");
console.log("ULTIMATE_SKILLS_INVARIANTS_PASS: charge, one-use limit, damage resolution, player targeting, CPU usage and cinematic presentation");

assert.match(duel, /c01:"حصن الشروق"[\s\S]*c30:"قلب المجرة"/, "All 30 heroes must have individually named ultimate attacks");
assert.match(duel, /window\.getCardUltimateName/, "The selected hero ultimate name must be available to the battle UI");
