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
drop policy if exists card_legends_pvp_select_participant on public.card_legends_pvp;
create policy card_legends_pvp_select_participant
on public.card_legends_pvp for select to authenticated
using (host_id = (select auth.uid()) or guest_id = (select auth.uid()));

drop policy if exists card_legends_pvp_insert_host on public.card_legends_pvp;
create policy card_legends_pvp_insert_host
on public.card_legends_pvp for insert to authenticated
with check (host_id = auth.uid() and guest_id is null and status = 'waiting');

-- Keep privileged queue access in a non-exposed schema. The public RPC wrapper
-- runs as invoker and can call this helper only after authentication.
create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon;
grant usage on schema private to authenticated;

create or replace function private.card_legends_claim_waiting_match(p_guest_deck jsonb)
returns setof public.card_legends_pvp
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_match public.card_legends_pvp;
begin
    if auth.uid() is null then
        raise exception 'Authentication required';
    end if;

    if jsonb_typeof(p_guest_deck) <> 'array'
       or jsonb_array_length(p_guest_deck) <> 5 then
        raise exception 'A five-card deck is required';
    end if;

    if exists (
        select 1
        from jsonb_array_elements(p_guest_deck) as item(value)
        where jsonb_typeof(item.value) <> 'string'
           or length(item.value #>> '{}') > 32
           or (item.value #>> '{}') <> 'main-hero'
              and (item.value #>> '{}') !~ '^(c(0[1-9]|[12][0-9]|30)|t(0[1-9]|1[0-5]))$'
    ) or (
        select count(distinct item.value #>> '{}')
        from jsonb_array_elements(p_guest_deck) as item(value)
    ) <> 5 or (
        select count(*)
        from jsonb_array_elements_text(p_guest_deck) as item(value)
        where item.value = 'main-hero'
    ) <> 1 then
        raise exception 'Invalid or duplicate deck entries';
    end if;

    select p.*
      into v_match
      from public.card_legends_pvp as p
     where p.status = 'waiting'
       and p.guest_id is null
       and p.host_id <> auth.uid()
     order by p.created_at asc
     for update skip locked
     limit 1;

    if not found then
        return;
    end if;

    update public.card_legends_pvp
       set guest_id = auth.uid(),
           guest_deck = p_guest_deck,
           status = 'matched'
     where id = v_match.id
     returning * into v_match;

    return next v_match;
end;
$$;

revoke all on function private.card_legends_claim_waiting_match(jsonb) from public;
revoke all on function private.card_legends_claim_waiting_match(jsonb) from anon;
grant execute on function private.card_legends_claim_waiting_match(jsonb) to authenticated;

create or replace function public.card_legends_claim_waiting_match(p_guest_deck jsonb)
returns setof public.card_legends_pvp
language sql
security invoker
set search_path = public, private, pg_temp
as $$
    select * from private.card_legends_claim_waiting_match(p_guest_deck);
$$;

revoke all on function public.card_legends_claim_waiting_match(jsonb) from public;
revoke all on function public.card_legends_claim_waiting_match(jsonb) from anon;
grant execute on function public.card_legends_claim_waiting_match(jsonb) to authenticated;

grant select, insert, update on public.card_legends_saves to authenticated;
grant select, insert on public.card_legends_pvp to authenticated;
revoke update on public.card_legends_pvp from authenticated;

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
