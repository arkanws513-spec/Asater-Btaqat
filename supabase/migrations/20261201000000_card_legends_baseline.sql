-- Baseline schema for the current browser client contract.
-- IMPORTANT: reconcile this with the existing paused Supabase project before applying.
-- This migration does NOT implement or enable synchronized PvP turns.

begin;

create table if not exists public.card_legends_saves (
    user_id uuid primary key references auth.users(id) on delete cascade,
    display_name varchar(80) not null default 'لاعب',
    profile jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

create table if not exists public.card_legends_pvp (
    id uuid primary key default gen_random_uuid(),
    host_id uuid not null references auth.users(id) on delete cascade,
    guest_id uuid references auth.users(id) on delete set null,
    host_deck jsonb not null default '[]'::jsonb,
    guest_deck jsonb not null default '[]'::jsonb,
    status text not null default 'waiting'
        check (status in ('waiting', 'matched', 'cancelled', 'finished')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint card_legends_pvp_distinct_players
        check (guest_id is null or guest_id <> host_id),
    constraint card_legends_pvp_host_deck_array
        check (jsonb_typeof(host_deck) = 'array'),
    constraint card_legends_pvp_guest_deck_array
        check (jsonb_typeof(guest_deck) = 'array')
);

create index if not exists card_legends_pvp_waiting_idx
    on public.card_legends_pvp (status, created_at)
    where status = 'waiting';

create or replace function public.card_legends_set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists card_legends_saves_updated_at on public.card_legends_saves;
create trigger card_legends_saves_updated_at
before update on public.card_legends_saves
for each row execute function public.card_legends_set_updated_at();

drop trigger if exists card_legends_pvp_updated_at on public.card_legends_pvp;
create trigger card_legends_pvp_updated_at
before update on public.card_legends_pvp
for each row execute function public.card_legends_set_updated_at();

alter table public.card_legends_saves enable row level security;
alter table public.card_legends_pvp enable row level security;

drop policy if exists card_legends_saves_select_own on public.card_legends_saves;
create policy card_legends_saves_select_own
on public.card_legends_saves for select to authenticated
using (user_id = auth.uid());

drop policy if exists card_legends_saves_insert_own on public.card_legends_saves;
create policy card_legends_saves_insert_own
on public.card_legends_saves for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists card_legends_saves_update_own on public.card_legends_saves;
create policy card_legends_saves_update_own
on public.card_legends_saves for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists card_legends_pvp_select_queue_or_participant on public.card_legends_pvp;
create policy card_legends_pvp_select_queue_or_participant
on public.card_legends_pvp for select to authenticated
using (status = 'waiting' or host_id = auth.uid() or guest_id = auth.uid());

drop policy if exists card_legends_pvp_insert_host on public.card_legends_pvp;
create policy card_legends_pvp_insert_host
on public.card_legends_pvp for insert to authenticated
with check (host_id = auth.uid() and guest_id is null and status = 'waiting');

drop policy if exists card_legends_pvp_claim_waiting on public.card_legends_pvp;
create policy card_legends_pvp_claim_waiting
on public.card_legends_pvp for update to authenticated
using (status = 'waiting' and guest_id is null and host_id <> auth.uid())
with check (guest_id = auth.uid() and host_id <> auth.uid() and status = 'matched');

grant select, insert, update on public.card_legends_saves to authenticated;
grant select, insert, update on public.card_legends_pvp to authenticated;

-- Enable row-change broadcasts for the host's matchmaking subscription when available.
do $$
begin
    if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
       and not exists (
           select 1 from pg_publication_tables
           where pubname = 'supabase_realtime'
             and schemaname = 'public'
             and tablename = 'card_legends_pvp'
       ) then
        execute 'alter publication supabase_realtime add table public.card_legends_pvp';
    end if;
end;
$$;

commit;
