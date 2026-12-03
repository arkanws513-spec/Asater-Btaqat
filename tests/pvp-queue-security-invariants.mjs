import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const modes = readFileSync("modes.js", "utf8");
const sql = readFileSync("supabase/migrations/20261201000000_card_legends_baseline.sql", "utf8");
const readme = readFileSync("supabase/README.md", "utf8");

assert.match(modes, /rpc\('card_legends_claim_waiting_match'/, "Matchmaking must use the atomic RPC");
assert.doesNotMatch(modes, /from\('card_legends_pvp'\)\.select\('\*'\)\.eq\('status','waiting'\)/, "Waiting decks must not be publicly readable");
assert.doesNotMatch(modes, /from\('card_legends_pvp'\)\.update\(\{guest_id:/, "Clients must not directly claim queue rows");
assert.match(sql, /create policy card_legends_pvp_select_participant[\s\S]*?using \(host_id = \(select auth\.uid\(\)\) or guest_id = \(select auth\.uid\(\)\)\)/);
assert.match(sql, /create or replace function private\.card_legends_claim_waiting_match[\s\S]*?security definer[\s\S]*?set search_path = ''/);
assert.match(sql, /create or replace function public\.card_legends_claim_waiting_match[\s\S]*?security invoker/);
assert.match(sql, /revoke all on function private\.card_legends_claim_waiting_match\(jsonb\) from public/);
assert.match(sql, /grant execute on function public\.card_legends_claim_waiting_match\(jsonb\) to authenticated/);
assert.match(sql, /revoke update on public\.card_legends_pvp from authenticated/);
assert.match(readme, /Waiting rows are visible only to their participants/);
console.log("PVP_QUEUE_SECURITY_PASS: hidden waiting decks, participant-only row reads, atomic private claim helper and no direct client updates");
