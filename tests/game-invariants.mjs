import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const modes = readFileSync("modes.js", "utf8");

const pool = html.match(/const cardPool=\[([\s\S]*?)\n\];/);
assert.ok(pool, "cardPool must exist");
const ids = [...pool[1].matchAll(/id:"(c\d+)"/g)].map((m) => m[1]);
assert.equal(ids.length, 30, "The base collection must contain 30 cards");
assert.equal(new Set(ids).size, 30, "Base card IDs must be unique");

assert.match(html, /window\.getBattleDeck\s*\?\s*window\.getBattleDeck\(\)/,
  "Normal matches must use the saved player deck");
assert.match(html, /cardPool\.filter\(card=>!playerIds\.has\(card\.id\)\)/,
  "The opponent deck must exclude the player's cards");
assert.match(modes, /window\.getBattleDeck=getBattleDeck/,
  "The deck builder must expose the saved deck to the match engine");
assert.match(modes, /مزامنة الأدوار والهجمات بين الجهازين لم تكتمل/,
  "Real multiplayer must not be advertised as ready before turn synchronization exists");
assert.match(modes, /error:lookupError/,
  "Matchmaking lookup errors must be handled");
assert.match(modes, /if\(lookupError\)/,
  "Lookup failures must return instead of leaving matchmaking pending");
assert.match(modes, /rpc\('card_legends_claim_waiting_match'/,
  "A guest must claim a waiting row through the atomic server-side RPC");
assert.doesNotMatch(modes, /from\('card_legends_pvp'\)\.update\(\{guest_id:/,
  "The browser must not update queue ownership directly");

assert.match(modes, /length:200/,
  "The 200 virtual opponents must remain available");

for (const file of ["index.html", "modes.js", "duel.js", "game-visual.css", "modes.css", "duel.css", "card-art.css"]) {
  assert.ok(readFileSync(file, "utf8").length > 0, `${file} must not be empty`);
}
assert.match(html, /card-art\.css/, "The game must load the generated card artwork stylesheet");
const artCss = readFileSync("card-art.css", "utf8");
const towerCode = readFileSync("modes.js", "utf8");
assert.match(towerCode, /class="towerCard '\+c\.id\+'/,
  "Tower and deck-builder cards must carry their artwork IDs");
const artManifest = JSON.parse(readFileSync("assets/cards/prompts.json", "utf8"));
assert.equal(artManifest.length, 45, "The artwork manifest must cover 30 base cards and 15 tower cards");
const artHashes = new Set();
for (const [prefix, count] of [["c", 30], ["t", 15]]) {
  for (let i = 1; i <= count; i++) {
    const id = `${prefix}${String(i).padStart(2, "0")}`;
    const path = `assets/cards/${id}.webp`;
    const image = readFileSync(path);
    assert.ok(image.length > 20000, `${path} must contain optimized generated artwork`);
    assert.equal(image.toString("ascii", 0, 4), "RIFF", `${path} must be a WebP file`);
    assert.equal(image.toString("ascii", 8, 12), "WEBP", `${path} must be a WebP file`);
    assert.match(artCss, new RegExp(`assets/cards/${id}\\.webp`), `${id} must be linked to the game art stylesheet`);
    artHashes.add(createHash("sha256").update(image).digest("hex"));
  }
}
assert.equal(artHashes.size, 45, "Every card must have a distinct image file");
assert.match(html, /const redirectTo=window\.location\.origin\+window\.location\.pathname/,
  "Google OAuth must return to the site where the player started login");
const supabaseSchema = readFileSync("supabase/migrations/20261201000000_card_legends_baseline.sql", "utf8");
assert.match(supabaseSchema, /create table if not exists public\.card_legends_saves/,
  "Cloud profile save schema must be versioned");
assert.match(supabaseSchema, /create table if not exists public\.card_legends_pvp/,
  "Matchmaking queue schema must be versioned");
assert.match(supabaseSchema, /enable row level security/,
  "Cloud tables must enable row-level security");
assert.match(supabaseSchema, /card_legends_saves_select_own/,
  "Users must only read their own saved profile");
assert.match(supabaseSchema, /private\.card_legends_claim_waiting_match/,
  "Only the private atomic helper may claim a waiting PvP row");
assert.match(supabaseSchema, /card_legends_pvp_select_participant/,
  "Waiting queue rows must not be visible to unrelated players");
assert.match(supabaseSchema, /alter publication supabase_realtime add table public\.card_legends_pvp/,
  "The matchmaking table must be eligible for Realtime updates");

assert.match(html, /function inspectCard\(id\)/, "Unlocked cards must have a detail view");
assert.match(html, /فرصة الصد/, "Card details must expose defensive combat stats");
assert.match(readFileSync("duel.js", "utf8"), /getCardBattleProfile/, "Card details must use the actual combat profile");
assert.match(html, /آخر 8 تشكيلات/, "Normal matches must explain opponent lineup rotation");
console.log("Asater gameplay invariants passed.");
