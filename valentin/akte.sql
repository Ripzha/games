-- ======================================================================
-- Welches Rätsel zu welchem Akt gehört
--
--    9 in Akt 1, 9 in Akt 2, 10 in Akt 3. Die Spielleitung öffnet einen
--    Akt für alle. Ein höheres Rätsel spielt aber nur, wer aus jedem
--    früheren Akt seine drei Erinnerungen hat. Was in einem Akt über drei
--    hinausgeht, gibt noch den Fund, wird aber nicht vorgemerkt.
--    Wer ein Rätsel schon hat, darf jederzeit helfen.
--    Dieselbe Liste steht in aufgaben/funde.js (RAETSEL_AKT).
-- ======================================================================
create or replace function public.valentin_raetselakt(p_raetsel text) returns integer language sql immutable set search_path = ''
as $$ select case
  when p_raetsel in ('klavier','spiegel','uhr','tv','duft','sauna','becher','fenster','kochen') then 1
  when p_raetsel in ('pfau','toilette','loewen','raetsel','buecher','bett','kerzen','tuer','traenke') then 2
  when p_raetsel in ('kissen','loewen2','angeln','funk','pinnwand','schaltpult','malen','globus','truhe','sterne') then 3 end $$;

create or replace function public.valentin_im_akt(p_runde integer, p_figur text, p_akt integer) returns integer language sql stable security definer set search_path = ''
as $$ select least(3, count(*))::int from public.valentin_inventar
  where runde = p_runde and figur = p_figur and gegenstand like 'fund-%' and public.valentin_raetselakt(substr(gegenstand, 6)) = p_akt $$;

-- Bis zu welchem Akt darf diese Figur gerade spielen?
create or replace function public.valentin_stufe(p_runde integer, p_figur text) returns integer language sql stable security definer set search_path = ''
as $$ select least(public.valentin_akt((select phase from public.valentin_runden where nr = p_runde)),
  case when public.valentin_im_akt(p_runde, p_figur, 1) < 3 then 1 when public.valentin_im_akt(p_runde, p_figur, 2) < 3 then 2 else 3 end) $$;

-- Eigene Erinnerungen und Beobachtungen, der Reihe nach durch die Akte
create or replace function public.valentin_offen(p_runde integer, p_figur text) returns integer language sql stable security definer set search_path = ''
as $$ select (coalesce(sum(public.valentin_im_akt(p_runde, p_figur, a)), 0))::int from generate_series(1, public.valentin_stufe(p_runde, p_figur)) a $$;

create or replace function public.valentin_darf(p_runde integer, p_figur text, p_raetsel text) returns boolean language sql stable security definer set search_path = ''
as $$
  with da as (select gegenstand g from public.valentin_inventar where runde = p_runde and figur = p_figur)
  select exists (select 1 from da where g = 'fund-' || p_raetsel)
    or (coalesce(public.valentin_raetselakt(p_raetsel) <= public.valentin_stufe(p_runde, p_figur), false)
      and (p_raetsel <> 'tuer' or exists (select 1 from da where g = 'fund-tuercode'))
      and (p_raetsel not in ('funk','pinnwand','schaltpult','malen','globus','truhe','sterne','traenke') or exists (select 1 from da where g = 'fund-tuer')))
$$;

create or replace function public.valentin_loesen(p_sitzung text, p_raetsel text, p_schluessel text, p_partner text) returns boolean language plpgsql security definer set search_path = ''
as $$
declare f text := public.valentin_wer(p_sitzung); r public.valentin_runden;
begin
  if f is null then return false; end if;
  select * into r from public.valentin_runden order by nr desc limit 1 for update;
  if public.valentin_raetselakt(p_raetsel) is null or not public.valentin_darf(r.nr, f, p_raetsel) then return true; end if;
  if r.probe and p_partner = 'uebung' then
    insert into public.valentin_inventar (runde, figur, gegenstand) values (r.nr, f, 'fund-' || p_raetsel) on conflict do nothing;
    perform public.valentin_zuteilen(r.nr);
    return true;
  end if;
  if coalesce(length(p_schluessel), 0) not between 3 and 120
     or p_partner is null or p_partner = f or not p_partner = any (public.valentin_figuren())
     or not public.valentin_darf(r.nr, p_partner, p_raetsel) then return true; end if;
  insert into public.valentin_loesungen (runde, raetsel, schluessel, figur, partner) values (r.nr, p_raetsel, p_schluessel, f, p_partner) on conflict do nothing;
  if exists (select 1 from public.valentin_loesungen where runde = r.nr and raetsel = p_raetsel and schluessel = p_schluessel and figur = p_partner and partner = f) then
    insert into public.valentin_inventar (runde, figur, gegenstand)
    values (r.nr, f, 'fund-' || p_raetsel), (r.nr, p_partner, 'fund-' || p_raetsel) on conflict do nothing;
    perform public.valentin_zuteilen(r.nr);
    if r.phase = 'wahl1' then perform public.valentin_deckung(r.nr, 2); end if;
    if r.phase in ('wahl2','stich') then perform public.valentin_deckung(r.nr, 2); perform public.valentin_deckung(r.nr, 3); end if;
  end if;
  return true;
end $$;

-- Aufnahmen gibt es erst in Akt 3. Die Zeugennotizen zum ersten Stück
-- warten darum nicht mehr auf eine.
do $$
declare s text; n text;
begin
  s := pg_get_functiondef('public.valentin_deckung(integer,integer)'::regprocedure);
  if s not like '%aufnahme%' then
    n := replace(s, 'cardinality(public.valentin_fehlt(p_runde)) > 0', 'cardinality(case when p_akt = 2 then array_remove(public.valentin_fehlt(p_runde), ''aufnahme'') else public.valentin_fehlt(p_runde) end) > 0');
    if n = s then raise exception 'deckung nicht gefunden'; end if;
    execute n;
  end if;
  s := pg_get_functiondef('public.valentin_stand(text)'::regprocedure);
  if s not like '%aufnahme%' then
    n := replace(s, 'else to_jsonb(public.valentin_fehlt(r.nr)) end', 'when public.valentin_akt(r.phase) = 2 then to_jsonb(array_remove(public.valentin_fehlt(r.nr), ''aufnahme'')) else to_jsonb(public.valentin_fehlt(r.nr)) end');
    if n = s then raise exception 'stand, fehlt nicht gefunden'; end if;
    s := n; n := replace(s, 'public.valentin_geloest(r.nr, f) - n,', '0,');
    if n = s then raise exception 'stand, wartet nicht gefunden'; end if;
    execute n;
  end if;
end $$;

revoke all on function public.valentin_raetselakt(text), public.valentin_im_akt(integer, text, integer), public.valentin_stufe(integer, text),
  public.valentin_offen(integer, text), public.valentin_darf(integer, text, text), public.valentin_loesen(text, text, text, text) from public, anon, authenticated;
grant execute on function public.valentin_loesen(text, text, text, text) to anon, authenticated;
