-- ======================================================================
-- Übersicht für die Spielleitung, und kein Raten am Zahlenschloss
--
--    Die Übersicht gibt nur Zahlen und gelöste Rätsel heraus. Keine
--    Texte, keine Rollen, und nicht, wer für wen gestimmt hat.
-- ======================================================================
alter table public.valentin_spieler add column if not exists pausiert boolean not null default false;

-- Der Code gilt erst mit allen vier Ziffernfunden dieser Runde
create or replace function public.valentin_eintragen(p_sitzung text, p_gegenstand text) returns boolean language plpgsql security definer set search_path = ''
as $$
declare f text := public.valentin_wer(p_sitzung); n integer;
begin
  if f is null then return false; end if;
  if p_gegenstand is null or p_gegenstand not in ('headset','fund-tuercode') then return false; end if;
  select max(nr) into n from public.valentin_runden;
  if p_gegenstand = 'fund-tuercode' and (select count(*) from public.valentin_inventar where runde = n and figur = f
      and gegenstand in ('fund-loewen','fund-kerzen','fund-raetsel','fund-spiegel')) < 4 then return false; end if;
  insert into public.valentin_inventar (runde, figur, gegenstand) values (n, f, p_gegenstand) on conflict do nothing;
  return true;
end $$;

create or replace function public.valentin_uebersicht(p_sitzung text) returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare r public.valentin_runden;
begin
  if public.valentin_wer(p_sitzung) is distinct from 'chase' then return null; end if;
  select * into r from public.valentin_runden order by nr desc limit 1;
  return jsonb_build_object('runde', r.nr, 'phase', r.phase, 'akt', public.valentin_akt(r.phase), 'reserve', r.reserve, 'fehlt', to_jsonb(public.valentin_fehlt(r.nr)),
    'spieler', coalesce((select jsonb_object_agg(s.figur, jsonb_build_object(
      'gesehen', floor(extract(epoch from now() - s.gesehen)), 'dabei', s.gewaehlt, 'pausiert', s.pausiert,
      'hinweise', public.valentin_offen(r.nr, s.figur), 'geloest', public.valentin_geloest(r.nr, s.figur),
      'funde', coalesce((select jsonb_agg(substr(gegenstand, 6) order by gefunden) from public.valentin_inventar i where i.runde = r.nr and i.figur = s.figur and gegenstand like 'fund-%'), '[]'),
      'gestimmt', exists (select 1 from public.valentin_stimmen v where v.runde = r.nr and v.wahl = r.phase and v.konto = s.konto)))
      from public.valentin_spieler s), '{}'));
end $$;

create or replace function public.valentin_pause(p_sitzung text, p_figur text, p_an boolean) returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if public.valentin_wer(p_sitzung) is distinct from 'chase' then return false; end if;
  update public.valentin_spieler set pausiert = coalesce(p_an, false) where figur = p_figur;
  return found;
end $$;

revoke all on function public.valentin_eintragen(text, text), public.valentin_uebersicht(text), public.valentin_pause(text, text, boolean) from public, anon, authenticated;
grant execute on function public.valentin_eintragen(text, text), public.valentin_uebersicht(text), public.valentin_pause(text, text, boolean) to anon, authenticated;
