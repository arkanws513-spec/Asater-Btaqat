import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";

const html = readFileSync("index.html", "utf8");
const helper = html.match(/const ENEMY_DECK_HISTORY_KEY=[\s\S]*?return chosen\.map\(freshCard\);\r?\n}/);
assert.ok(helper, "The fresh enemy-deck generator must exist");

const cards = Array.from({ length: 30 }, (_, i) => ({
  id: "c" + String(i + 1).padStart(2, "0"),
  hp: 20 + i,
  max: 20 + i,
  atk: 4 + (i % 8),
  cost: 1 + (i % 3)
}));
const storage = new Map();
let shuffleCount = 0;
const context = {
  cardPool: cards,
  localStorage: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  },
  shuffle: items => {
    const shift = shuffleCount++ % items.length;
    return [...items.slice(shift), ...items.slice(0, shift)];
  },
  freshCard: card => ({ ...card, hp: card.max, shield: 0, skip: 0, used: false })
};
runInNewContext(helper[0], context);
const playerIds = new Set(cards.slice(0, 5).map(card => card.id));
const first = context.buildFreshEnemyDeck(playerIds);
const second = context.buildFreshEnemyDeck(playerIds);
assert.equal(first.length, 5);
assert.equal(second.length, 5);
assert.equal(new Set(first.map(card => card.id)).size, 5);
assert.equal(new Set(second.map(card => card.id)).size, 5);
assert.ok(first.every(card => !playerIds.has(card.id)));
assert.ok(second.every(card => !playerIds.has(card.id)));
assert.notEqual(
  context.enemyDeckKey(first),
  context.enemyDeckKey(second),
  "A new normal encounter must not repeat the previous opponent lineup"
);
assert.match(html, /function startMatch\(mode="normal"\)/);
assert.match(html, /startMatch\("normal"\)/);
assert.match(readFileSync("modes.js", "utf8"), /startMatch\("bot"\)/);

console.log("Enemy deck rotation invariants passed.");
