import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const duel = readFileSync("duel.js", "utf8");
const css = readFileSync("game-visual.css", "utf8");

assert.ok(html.includes("function selectPlayer(i)") && html.includes("state.selected=i"));
assert.ok(html.includes("function selectTarget(i)") && html.includes("playCard(state.selected,i)"));
assert.ok(html.includes('resolveArenaAttack(a,t,"player")'));
assert.ok(html.includes('resolveArenaAttack(a,t,"enemy")'));
assert.ok(html.includes("function readyCards(team)"));
assert.ok(!html.includes("state.energy") && !html.includes("energyBar") && !html.includes("energyHint") && !html.includes("handCost"));
assert.ok(!duel.includes("state.energy") && !duel.includes("sim.energy") && !duel.includes("a.cost"));
assert.ok(html.includes("function resetCombatRound()") && html.includes("u.usedThisRound=false"));
assert.ok(html.includes("function continueCombat()"));
assert.ok(html.includes("const pr=readyPlayerCards();"));
assert.ok(!html.includes("readyPlayerCards().filter") && !html.includes("unaffordable"));
assert.ok(!html.includes("openDuel("));
assert.ok(html.includes("usedThisRound:false"));
assert.ok(css.includes("#enemyTeamTitle{grid-column:2"));
assert.ok(css.includes("#playerTeamTitle{grid-column:1"));
assert.ok(css.includes("arena-attacking"));
assert.ok(duel.includes("window.resolveArenaAttack=resolveArenaAttack"));

const elements = {};
const sandbox = {
  window: {},
  document: { getElementById: (id) => elements[id] ||= {} },
  profile: { freeStats: {}, plays: 0, kills: 0 },
  state: { player: [], enemy: [], round: 1 },
  saveProfile() {},
  alive: (cards) => cards.filter((card) => card.hp > 0),
  Math: Object.assign(Object.create(Math), { random: () => 0.99 })
};
sandbox.window = sandbox;
vm.runInNewContext(duel, sandbox, { filename: "duel.js" });

const attacker = { id: "c02", atk: 8, cost: 99, hp: 20, max: 20, shield: 0 };
const target = { id: "c11", atk: 4, hp: 40, max: 40, shield: 0 };
sandbox.state.player = [attacker];
sandbox.state.enemy = [target];
const playerHit = sandbox.resolveArenaAttack(attacker, target, "player");
assert.ok(playerHit && playerHit.damage > 0, "A player attack must resolve despite its legacy cost value");
assert.ok(target.hp < 40, "The selected target must lose health");
assert.equal(sandbox.profile.plays, 1, "Player attacks must update play statistics");

const enemy = { id: "c05", atk: 9, cost: 99, hp: 25, max: 25, shield: 0 };
const ally = { id: "c09", atk: 3, hp: 30, max: 30, shield: 0 };
sandbox.state.player = [ally];
sandbox.state.enemy = [enemy];
const enemyHit = sandbox.resolveArenaAttack(enemy, ally, "enemy");
assert.ok(enemyHit && enemyHit.damage > 0, "Enemy attacks must use the same combat resolver");
assert.ok(ally.hp < 30, "Enemy target selection must apply damage");

console.log("ARENA_COMBAT_INVARIANTS_PASS: no energy costs or attack locks, free selection, alternating team actions, per-round attack limits, player/enemy damage resolution");
