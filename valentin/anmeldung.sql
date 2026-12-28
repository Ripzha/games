-- Anmeldung für das Valentinsspiel
--
-- Stand vor der Runde. valentin_stand und valentin_eintragen sind inzwischen
-- durch neuere ersetzt, diese Datei also nicht noch einmal ausführen.
--
-- Baut auf spieler.sql und inventar.sql auf. Ist in „SFRPG Games“ schon
-- eingespielt und liegt hier zum Nachlesen.
--
-- Figur und Passwort ergeben eine Sitzung. Die Sitzung behält der Browser,
-- das Passwort nicht. In der Datenbank liegt beides nur als Prüfwert.
-- Lesen und Eintragen geht ausschliesslich über die Funktionen hier unten,
-- und die kennen die Figur aus der Sitzung. Niemand kann also für eine
-- fremde Figur etwas eintragen oder bei ihr nachsehen.

alter table public.valentin_spieler alter column schluessel drop not null;
alter table public.valentin_spieler add column if not exists passwort     text;
alter table public.valentin_spieler add column if not exists fehlversuche integer not null default 0;
alter table public.valentin_spieler add column if not exists gesperrt_bis timestamptz;

create table if not exists public.valentin_sitzungen (
  pruefwert bytea       primary key,
  figur     text        not null references public.valentin_spieler (figur) on delete cascade,
  erstellt  timestamptz not null default now()
);
create index if not exists valentin_sitzungen_figur on public.valentin_sitzungen (figur);
alter table public.valentin_sitzungen enable row level security;

-- Direkt an die Tabellen kommt niemand mehr. Offen bleibt nur, welche
-- Figuren schon vergeben sind.
revoke all on public.valentin_sitzungen from anon, authenticated;
revoke all on public.valentin_inventar  from anon, authenticated;
revoke all on public.valentin_spieler   from anon, authenticated;
revoke insert (figur, schluessel) on public.valentin_spieler from anon, authenticated;
grant select (figur, gewaehlt) on public.valentin_spieler to anon, authenticated;

-- Welche Figur gehört zu dieser Sitzung? Nur für die Funktionen hier.
create or replace function public.valentin_wer(p_sitzung text)
returns text language sql stable security definer set search_path = ''
as $$
  select figur from public.valentin_sitzungen
   where pruefwert = extensions.digest(p_sitzung, 'sha256');
$$;

create or replace function public.valentin_sitzung_neu(p_figur text)
returns text language plpgsql security definer set search_path = ''
as $$
declare s text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  insert into public.valentin_sitzungen (pruefwert, figur)
  values (extensions.digest(s, 'sha256'), p_figur);
  return s;
end;
$$;

-- Eine freie Figur nehmen und ein Passwort dafür setzen. p_alt ist der
-- frühere achtstellige Schlüssel, für Figuren aus der Zeit davor.
create or replace function public.valentin_registrieren(p_figur text, p_passwort text, p_alt text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare getroffen integer; h text;
begin
  if p_figur is null or p_figur not in ('chase','logan','figur3','figur4','figur5','figur6') then
    return jsonb_build_object('grund', 'unbekannt');
  end if;
  if p_passwort is null or char_length(p_passwort) < 6 or octet_length(p_passwort) > 72 then
    return jsonb_build_object('grund', 'laenge');
  end if;
  h := extensions.crypt(p_passwort, extensions.gen_salt('bf', 8));
  insert into public.valentin_spieler (figur, passwort) values (p_figur, h)
  on conflict (figur) do nothing;
  get diagnostics getroffen = row_count;
  if getroffen = 0 and p_alt is not null then
    update public.valentin_spieler set passwort = h, schluessel = null
     where figur = p_figur and passwort is null and schluessel = p_alt;
    get diagnostics getroffen = row_count;
  end if;
  if getroffen = 0 then return jsonb_build_object('grund', 'vergeben'); end if;
  return jsonb_build_object('sitzung', public.valentin_sitzung_neu(p_figur));
end;
$$;

-- Nach fünf falschen Passwörtern ist die Figur eine Minute gesperrt.
create or replace function public.valentin_anmelden(p_figur text, p_passwort text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare z public.valentin_spieler;
begin
  select * into z from public.valentin_spieler where figur = p_figur for update;
  if not found then return jsonb_build_object('grund', 'frei'); end if;
  if z.gesperrt_bis > now() then return jsonb_build_object('grund', 'gesperrt'); end if;
  if z.passwort is null or p_passwort is null
     or extensions.crypt(p_passwort, z.passwort) <> z.passwort then
    update public.valentin_spieler
       set fehlversuche = case when z.fehlversuche >= 4 then 0 else z.fehlversuche + 1 end,
           gesperrt_bis = case when z.fehlversuche >= 4 then now() + interval '1 minute' end
     where figur = p_figur;
    return jsonb_build_object('grund', 'falsch');
  end if;
  update public.valentin_spieler set fehlversuche = 0, gesperrt_bis = null where figur = p_figur;
  return jsonb_build_object('sitzung', public.valentin_sitzung_neu(p_figur));
end;
$$;

-- Alles, was die eigene Figur hat. Leer (null), wenn die Sitzung nicht gilt.
create or replace function public.valentin_stand(p_sitzung text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('figur', w.f, 'sachen',
           coalesce((select jsonb_agg(i.gegenstand order by i.gefunden)
                       from public.valentin_inventar i where i.figur = w.f), '[]'::jsonb))
    from (select public.valentin_wer(p_sitzung) as f) w
   where w.f is not null;
$$;

create or replace function public.valentin_eintragen(p_sitzung text, p_gegenstand text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare f text := public.valentin_wer(p_sitzung);
begin
  if f is null then return false; end if;
  if p_gegenstand is null or p_gegenstand !~ '^(headset|fund-[a-z0-9]{2,20})$' then return false; end if;
  insert into public.valentin_inventar (figur, gegenstand) values (f, p_gegenstand)
  on conflict do nothing;
  return true;
end;
$$;

create or replace function public.valentin_abmelden(p_sitzung text)
returns void language sql security definer set search_path = ''
as $$
  delete from public.valentin_sitzungen where pruefwert = extensions.digest(p_sitzung, 'sha256');
$$;

-- Figur hergeben. Ihre Funde bleiben, damit jemand anders weiterspielen kann.
create or replace function public.valentin_freigeben(p_sitzung text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare getroffen integer;
begin
  delete from public.valentin_spieler where figur = public.valentin_wer(p_sitzung);
  get diagnostics getroffen = row_count;
  return getroffen > 0;
end;
$$;

revoke all on function public.valentin_wer(text), public.valentin_sitzung_neu(text)
  from public, anon, authenticated;
revoke all on function public.valentin_registrieren(text, text, text), public.valentin_anmelden(text, text),
  public.valentin_stand(text), public.valentin_eintragen(text, text),
  public.valentin_abmelden(text), public.valentin_freigeben(text) from public;
grant execute on function public.valentin_registrieren(text, text, text), public.valentin_anmelden(text, text),
  public.valentin_stand(text), public.valentin_eintragen(text, text),
  public.valentin_abmelden(text), public.valentin_freigeben(text) to anon, authenticated;

-- Die alten Wege mit dem achtstelligen Schlüssel sind zu.
revoke execute on function public.valentin_uebernehmen(text, text) from anon, authenticated;
revoke execute on function public.valentin_abgeben(text, text)     from anon, authenticated;
