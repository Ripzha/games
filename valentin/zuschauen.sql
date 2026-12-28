-- ======================================================================
-- Letzter Standort, Gamertag und Zuschauen
--
--    ort     wo ein Spieler zuletzt stand. Von dort läuft seine Figur
--            weiter, wenn er weg ist, und dort steht er wieder, wenn er
--            zurückkommt, auch auf einem anderen Gerät.
--    schau   ein Zufallsname für den Kanal, über den die Spielleitung
--            (Delsyn) den Bildschirm eines Spielers sieht. Ihn erfahren nur
--            die Spielleitung und dieser eine Spieler. Er gilt eine Minute
--            und wird verlängert, solange zugeschaut wird.
-- ======================================================================
alter table public.valentin_spieler add column if not exists ort       jsonb;
alter table public.valentin_spieler add column if not exists schau     text;
alter table public.valentin_spieler add column if not exists schau_bis timestamptz;
-- Der Gamertag, unter dem man mitspielt
alter table public.valentin_spieler add column if not exists gamertag  text;
create unique index if not exists valentin_spieler_gamertag on public.valentin_spieler (lower(gamertag));

create or replace function public.valentin_name(p_sitzung text, p_name text)
returns text language plpgsql security definer set search_path = ''
as $$
declare f text := public.valentin_wer(p_sitzung); n text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')); wessen text;
begin
  if f is null then return 'offline'; end if;
  if char_length(n) not between 2 and 16 then return 'laenge'; end if;
  if n ~ '[<>&"''`\\[:cntrl:]]' then return 'zeichen'; end if;
  wessen := jsonb_build_object('delsyn','chase','logan','logan','gerda','figur3','valentin','figur4','maryama','figur5','veronika','figur6') ->> lower(n);
  if wessen is not null and wessen <> f then return 'figur'; end if;
  update public.valentin_spieler set gamertag = n where figur = f;
  return 'ok';
exception when unique_violation then return 'vergeben';
end $$;

create or replace function public.valentin_ort(p_sitzung text, p_raum integer, p_x numeric, p_blickt integer, p_von text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare f text := public.valentin_wer(p_sitzung);
begin
  if f is null or p_raum is null or p_raum not between 0 and 60 or p_x is null or p_x not between 0 and 100 then return false; end if;
  update public.valentin_spieler set gesehen = now(),
    ort = jsonb_build_object('raum', p_raum, 'x', round(p_x, 1), 'blickt', case when p_blickt = -1 then -1 else 1 end, 'von', left(p_von, 20))
   where figur = f;
  return true;
end $$;

-- Nur die Spielleitung. Gibt den Kanal zurück oder nichts.
create or replace function public.valentin_schauen(p_sitzung text, p_figur text)
returns text language plpgsql security definer set search_path = ''
as $$
declare k text;
begin
  if public.valentin_wer(p_sitzung) is distinct from 'chase' then return null; end if;
  update public.valentin_spieler
     set schau = case when schau_bis > now() then schau else encode(extensions.gen_random_bytes(18), 'hex') end,
         schau_bis = now() + interval '1 minute'
   where figur = p_figur returning schau into k;
  return coalesce(k, 'frei');
end $$;

-- Der Spieler fragt, ob ihm gerade jemand zuschaut
create or replace function public.valentin_schau(p_sitzung text)
returns text language sql stable security definer set search_path = ''
as $$ select schau from public.valentin_spieler where figur = public.valentin_wer(p_sitzung) and schau_bis > now() $$;

create or replace function public.valentin_haus() returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('zeit', extract(epoch from clock_timestamp()) * 1000, 'runde', r.nr, 'phase', r.phase, 'saat', r.saat, 'probe', r.probe,
    'figuren', coalesce((select jsonb_object_agg(figur, floor(extract(epoch from now() - gesehen))) from public.valentin_spieler), '{}'),
    'namen', coalesce((select jsonb_object_agg(figur, gamertag) from public.valentin_spieler where gamertag is not null), '{}'),
    'orte', coalesce((select jsonb_object_agg(figur, ort || jsonb_build_object('ab', floor(extract(epoch from gesehen)))) from public.valentin_spieler where ort is not null), '{}'))
  from public.valentin_runden r order by nr desc limit 1;
$$;

revoke all on function public.valentin_ort(text, integer, numeric, integer, text), public.valentin_schauen(text, text),
  public.valentin_schau(text), public.valentin_name(text, text), public.valentin_haus() from public, anon, authenticated;
grant execute on function public.valentin_ort(text, integer, numeric, integer, text), public.valentin_schauen(text, text),
  public.valentin_schau(text), public.valentin_name(text, text), public.valentin_haus() to anon, authenticated;
