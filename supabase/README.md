# Supabase integration notes

The browser client currently references one Supabase project and two public tables:

- `card_legends_saves`: one row per authenticated user; stores `user_id`, `display_name`, and the JSON `profile`.
- `card_legends_pvp`: waiting/matched queue rows; stores host/guest IDs and their five-card deck IDs.

The browser client uses Supabase Auth with Google OAuth, Postgres table access, and a Realtime subscription to updates on `card_legends_pvp`. The OAuth callback is built from the current page origin and path, so both stable GitHub Pages and Vercel production URLs must be allowed in Supabase Auth URL configuration.

The queue client claims an opponent through `public.card_legends_claim_waiting_match`. Waiting rows are visible only to their participants; the privileged atomic claim helper lives in the non-exposed `private` schema, while the public RPC wrapper runs as `SECURITY INVOKER`. Authenticated clients have no direct `UPDATE` grant on the queue table. Do not restore a public `status = 'waiting'` read policy: it would expose the waiting player's deck before a match.

Allowed production redirect URLs to configure after the project is active:

- `https://arkanws513-spec.github.io/Asater-Btaqat/`
- `https://asater-btaqat-preview.vercel.app/`

There is no Firebase or Firestore client integration in the current repository.

## Baseline migration

`migrations/20261201000000_card_legends_baseline.sql` records the minimum table and RLS contract inferred from the current client code. It is a **baseline proposal**, not a verified copy of the existing database schema.

Before applying it:

1. Restore or otherwise access the existing Supabase project.
2. Inspect its current tables, columns, constraints, indexes, grants, and RLS policies.
3. Reconcile this migration with the live schema; do not blindly apply it over an unknown existing schema.
4. In Supabase API settings, confirm `public` is exposed to the Data API and `private` is **not** exposed. Supabase no longer automatically exposes newly created public tables on newer projects.
5. Configure Google OAuth in Supabase Auth and allow the exact production and preview redirect URLs used by the game.
6. Verify the Realtime publication includes `card_legends_pvp`.

The project was observed as `INACTIVE` during the 2026-12-01 audit, so the live schema and RLS policies could not be inspected or tested. This migration has **not** been applied.

## Important multiplayer boundary

The current queue table only supports finding a waiting player and announcing a match. It does not store or synchronize battle turns, card selections, attacks, health, or match completion between devices. Real PvP must remain disabled until a separate authoritative match-state protocol and its authorization policies are implemented and tested.

The Godot edition currently uses local save data and does not use this Supabase schema.
