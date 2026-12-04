import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const duel = readFileSync("duel.js", "utf8");
const css = readFileSync("game-visual.css", "utf8");

assert.match(html, /function selectPlayer\(i\)[\s\S]*?state\.selected=i/);
assert.match(html, /function selectTarget\(i\)[\s\S]*?playCard\(state\.selected,i\)/);
assert.match(html, /function playCard\(pi,ei\)[\s\S]*?resolveArenaAttack\(a,t,"player"\)/);
assert.match(html, /function enemyAction\(\)[\s\S]*?resolveArenaAttack\(a,t,"enemy"\)/);
assert.match(html, /function readyCards\(team\)/);
assert.match(html, /const lowEnergy=!enemy&&state\.energy<Number\(u\.cost\|\|0\)/, "Cards beyond current energy must be visibly disabled");
assert.match(html, /if\(state\.energy<Number\(state\.player\[i\]\.cost\|\|0\)\)/, "Selecting an unaffordable card must be blocked");
assert.match(html, /energyHint/, "The player must be told why expensive cards are unavailable");
assert.match(html, /state\.energy<Number\(u\.cost\|\|0\)\?"disabled"/, "The hand must disable cards that exceed available energy");
assert.match(html, /function resetCombatRound\(\)[\s\S]*?u\.usedThisRound=false/);
assert.match(html, /function continueCombat\(\)/);
assert.match(html, /readyPlayerCards\(\)\.filter\(u=>Number\(u\.cost\|\|0\)<=state\.energy\)/, "Only affordable player cards should keep the round open");
assert.match(html, /state\.player\.forEach\(u=>\{if\(u\.hp>0&&!u\.usedThisRound\)u\.usedThisRound=true;\}\)/, "Unaffordable remaining cards must be passed so energy can regenerate");
assert.doesNotMatch(html, /openDuel\(/, "The active game flow must not open the old one-on-one overlay");
assert.match(html, /usedThisRound:false/, "Every new card must start ready");
assert.match(css, /#enemyTeamTitle\{grid-column:2/);
assert.match(css, /#playerTeamTitle\{grid-column:1/);
assert.match(css, /arena-attacking/);
assert.match(duel, /window\.resolveArenaAttack=resolveArenaAttack/);

const elements = {};
const sandbox = {
  window: {},
  document: { getElementById: (id) => elements[id] ||= {} },
  profile: { freeStats: {}, plays: 0, kills: 0 },
  state: { energy: 5, player: [], enemy: [] },
  saveProfile() {},
  alive: (cards) => cards.filter((card) => card.hp > 0),
  Math: Object.assign(Object.create(Math), { random: () => 0.99 })
};
sandbox.window = sandbox;
vm.runInNewContext(duel, sandbox, { filename: "duel.js" });

const attacker = { id: "c02", atk: 8, cost: 1, hp: 20, max: 20, shield: 0 };
const target = { id: "c11", atk: 4, hp: 40, max: 40, shield: 0 };
sandbox.state.player = [attacker];
sandbox.state.enemy = [target];
const playerHit = sandbox.resolveArenaAttack(attacker, target, "player");
assert.ok(playerHit && playerHit.damage > 0, "A player attack must resolve damage");
assert.ok(target.hp < 40, "The selected target must lose health");
assert.equal(sandbox.state.energy, 4, "Player attacks must spend the card energy cost");
assert.equal(sandbox.profile.plays, 1, "Player attacks must update play statistics");
sandbox.state.energy = 0;
const hpBeforeUnaffordable = target.hp;
assert.equal(sandbox.resolveArenaAttack(attacker, target, "player"), null, "A player cannot attack without enough energy");
assert.equal(target.hp, hpBeforeUnaffordable, "An unaffordable attack must not damage its target");
assert.equal(sandbox.profile.plays, 1, "An unaffordable attack must not count as a play");

const enemy = { id: "c05", atk: 9, cost: 1, hp: 25, max: 25, shield: 0 };
const ally = { id: "c09", atk: 3, hp: 30, max: 30, shield: 0 };
sandbox.state.player = [ally];
sandbox.state.enemy = [enemy];
const enemyHit = sandbox.resolveArenaAttack(enemy, ally, "enemy");
assert.ok(enemyHit && enemyHit.damage > 0, "Enemy attacks must use the same combat resolver");
assert.ok(ally.hp < 30, "Enemy target selection must apply damage");

console.log("ARENA_COMBAT_INVARIANTS_PASS: free attacker/target selection, alternating team actions, per-round attack limits, and player/enemy damage resolution");
