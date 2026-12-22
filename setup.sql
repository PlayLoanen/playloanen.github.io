-- Loanen: paste all of this into the Supabase SQL Editor and press Run. Safe to run twice.
create table if not exists public.loanen_players (id text primary key, nick text not null default '', leagues text[] not null default '{}', days jsonb not null default '{}', updated_at timestamptz not null default now());
create table if not exists public.loanen_leagues (code text primary key, name text not null, created_at timestamptz not null default now());
create table if not exists public.loanen_appeals (player text not null, n int not null, q int not null, answer text not null, created_at timestamptz not null default now(), primary key (player, n, q, answer));

-- Nobody can touch the tables directly. The game only gets the functions below.
alter table public.loanen_players enable row level security;
alter table public.loanen_leagues enable row level security;
alter table public.loanen_appeals enable row level security;
revoke all on public.loanen_players, public.loanen_leagues, public.loanen_appeals from anon, authenticated;

-- A player is known by a hash of a random key kept on their phone.
create or replace function public.loanen_id(p_key text) returns text language plpgsql immutable set search_path = '' as $$
begin
  if p_key is null or p_key !~ '^[a-f0-9]{32}$' then raise exception 'bad key'; end if;
  return left(encode(sha256(convert_to(p_key, 'UTF8')), 'hex'), 24);
end $$;

create or replace function public.loanen_save(p_key text, p_nick text, p_leagues text[], p_days jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare v_id text := public.loanen_id(p_key); d record; x jsonb; v_sum int;
begin
  if jsonb_typeof(p_days) is distinct from 'object' or length(p_days::text) > 60000 then raise exception 'bad days'; end if;
  -- Every day must be a journey that has opened, 0 to 700 miles, with seven short answers whose miles add up.
  for d in select key, value from jsonb_each(p_days) loop
    if d.key !~ '^[1-9][0-9]{0,4}$' or d.key::int > (now() at time zone 'Europe/London')::date - date '2026-12-21'
      or jsonb_typeof(d.value) is distinct from 'object' or jsonb_typeof(d.value -> 'a') is distinct from 'array' or jsonb_typeof(d.value -> 'm') is distinct from 'number' then raise exception 'bad day'; end if;
    if jsonb_array_length(d.value -> 'a') <> 7 or (d.value - 'a' - 'm') <> '{}'::jsonb then raise exception 'bad day'; end if;
    v_sum := 0;
    for x in select value from jsonb_array_elements(d.value -> 'a') loop
      if x = '0'::jsonb then continue; end if;
      if jsonb_typeof(x) is distinct from 'array' then raise exception 'bad answer'; end if;
      if jsonb_array_length(x) <> 2 or jsonb_typeof(x -> 0) <> 'string' or length(x ->> 0) > 80 or (x ->> 1) !~ '^[0-5]$' then raise exception 'bad answer'; end if;
      v_sum := v_sum + (array[10, 25, 40, 55, 75, 100])[(x ->> 1)::int + 1];
    end loop;
    if (d.value ->> 'm') <> v_sum::text then raise exception 'bad miles'; end if;
  end loop;
  if coalesce(array_length(p_leagues, 1), 0) > 30 or exists (select 1 from unnest(p_leagues) c where c is null or c !~ '^[a-z0-9]{8,12}$') then raise exception 'bad leagues'; end if;
  if not exists (select 1 from public.loanen_players where id = v_id) and (select count(*) from public.loanen_players) >= 20000 then raise exception 'full'; end if;
  insert into public.loanen_players as t (id, nick, leagues, days) values (v_id, left(btrim(coalesce(p_nick, '')), 20), coalesce(p_leagues, '{}'), p_days)
  on conflict (id) do update set nick = excluded.nick, leagues = excluded.leagues, days = t.days || excluded.days, updated_at = now();
  return v_id;
end $$;

create or replace function public.loanen_load(p_key text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nick', p.nick, 'days', p.days, 'leagues', coalesce((select jsonb_agg(jsonb_build_object('code', l.code, 'name', l.name)) from public.loanen_leagues l where l.code = any (p.leagues)), '[]'::jsonb))
  from public.loanen_players p where p.id = public.loanen_id(p_key);
$$;

create or replace function public.loanen_league_new(p_code text, p_name text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_code is null or p_code !~ '^[a-z0-9]{8,12}$' or length(btrim(coalesce(p_name, ''))) = 0 then raise exception 'bad league'; end if;
  if (select count(*) from public.loanen_leagues) >= 2000 then raise exception 'full'; end if;
  insert into public.loanen_leagues (code, name) values (p_code, left(btrim(p_name), 30));
end $$;

create or replace function public.loanen_league(p_code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', l.name, 'players', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nick', p.nick, 'days', p.days)) from (select * from public.loanen_players where l.code = any (leagues) limit 250) p), '[]'::jsonb))
  from public.loanen_leagues l where l.code = p_code;
$$;

-- How many other players gave the same answers as you on one day. No names.
create or replace function public.loanen_same(p_key text, p_n int) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select days -> p_n::text -> 'a' as a from public.loanen_players where id = public.loanen_id(p_key)),
  others as (select days -> p_n::text -> 'a' as a from public.loanen_players where id <> public.loanen_id(p_key) and days ? p_n::text)
  select jsonb_build_object('players', (select count(*) from others), 'same', (select jsonb_agg((select count(*) from others o, me where o.a -> i ->> 0 = me.a -> i ->> 0) order by i) from generate_series(0, 6) i));
$$;

create or replace function public.loanen_appeal(p_key text, p_n int, p_q int, p_answer text) returns void language plpgsql security definer set search_path = '' as $$
declare v_id text := public.loanen_id(p_key);
begin
  if p_n is null or p_n < 1 or p_q is null or p_q not between 0 and 6 or length(btrim(coalesce(p_answer, ''))) = 0 then raise exception 'bad appeal'; end if;
  if length(p_answer) > 60 or p_answer !~ '^[[:alnum:] .,''’&()/?!-]+$' or p_n > (now() at time zone 'Europe/London')::date - date '2026-12-21' then raise exception 'bad appeal'; end if;
  if (select count(*) from public.loanen_appeals where created_at > now() - interval '1 day') >= 500 or (select count(*) from public.loanen_appeals where player = v_id and created_at > now() - interval '1 day') >= 40 then raise exception 'too many'; end if;
  insert into public.loanen_appeals (player, n, q, answer) values (v_id, p_n, p_q, left(btrim(p_answer), 60)) on conflict do nothing;
end $$;

-- The last two weeks of appeals, without saying who sent them, for the morning check.
create or replace function public.loanen_appeals_open() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('n', n, 'q', q, 'answer', answer, 'times', times) order by n, q, answer), '[]'::jsonb)
  from (select n, q, answer, count(*) as times from public.loanen_appeals where created_at > now() - interval '14 days' group by 1, 2, 3 limit 500) a;
$$;

revoke execute on function public.loanen_id(text), public.loanen_save(text, text, text[], jsonb), public.loanen_load(text), public.loanen_league_new(text, text), public.loanen_league(text), public.loanen_same(text, int), public.loanen_appeal(text, int, int, text), public.loanen_appeals_open() from public, anon, authenticated;
grant usage on schema public to anon;
grant execute on function public.loanen_save(text, text, text[], jsonb), public.loanen_load(text), public.loanen_league_new(text, text), public.loanen_league(text), public.loanen_same(text, int), public.loanen_appeal(text, int, int, text), public.loanen_appeals_open() to anon;
notify pgrst, 'reload schema';
select 'Loanen is ready' as result;
