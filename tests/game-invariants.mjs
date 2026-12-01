import { readFileSync } from "node:fs";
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
assert.match(modes, /if\(matched\)/,
  "A guest may only launch after winning the atomic waiting-row update");
assert.match(modes, /سبق لاعب آخر إلى هذا الخصم/,
  "A matchmaking race must provide retry feedback");

assert.match(modes, /length:200/,
  "The 200 virtual opponents must remain available");

for (const file of ["index.html", "modes.js", "duel.js", "game-visual.css", "modes.css", "duel.css"]) {
  assert.ok(readFileSync(file, "utf8").length > 0, `${file} must not be empty`);
}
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
assert.match(supabaseSchema, /card_legends_pvp_claim_waiting/,
  "Only an authenticated guest may claim a waiting PvP row");
assert.match(supabaseSchema, /alter publication supabase_realtime add table public\.card_legends_pvp/,
  "The matchmaking table must be eligible for Realtime updates");

console.log("Asater gameplay invariants passed.");
