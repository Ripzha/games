-- ======================================================================
-- Die Spielleitung hat ihr eigenes Passwort
--
--    Sie hängt an keiner Figur mehr. Wer Delsyn spielt, spielt nur Delsyn.
--    Festlegen kann das Passwort beim ersten Mal nur, wer gerade mit
--    Delsyn angemeldet ist. Danach geht es nur noch mit dem Passwort
--    selbst. Gespeichert ist nur der Prüfwert.
-- ======================================================================
create table if not exists public.valentin_admin (
  eins boolean primary key default true check (eins), passwort text not null,
  fehlversuche integer not null default 0, gesperrt_bis timestamptz
);
create table if not exists public.valentin_admin_sitzungen (pruefwert bytea primary key, seit timestamptz not null default now());
alter table public.valentin_admin enable row level security;
alter table public.valentin_admin_sitzungen enable row level security;
revoke all on public.valentin_admin, public.valentin_admin_sitzungen from anon, authenticated;

create or replace function public.valentin_ist_leitung(p_sitzung text) returns boolean language sql stable security definer set search_path = ''
as $$ select p_sitzung is not null and exists (select 1 from public.valentin_admin_sitzungen where pruefwert = extensions.digest(p_sitzung, 'sha256')) $$;

create or replace function public.valentin_admin_da() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.valentin_admin) $$;

create or replace function public.valentin_admin_sitzung() returns jsonb language plpgsql security definer set search_path = ''
as $$
declare s text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  insert into public.valentin_admin_sitzungen (pruefwert) values (extensions.digest(s, 'sha256'));
  return jsonb_build_object('sitzung', s);
end $$;

create or replace function public.valentin_admin_setzen(p_sitzung text, p_passwort text) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare n integer;
begin
  if p_passwort is null or char_length(p_passwort) < 8 or octet_length(p_passwort) > 72 then return jsonb_build_object('grund', 'laenge'); end if;
  if public.valentin_wer(p_sitzung) is distinct from 'chase' then return jsonb_build_object('grund', 'nein'); end if;
  insert into public.valentin_admin (passwort) values (extensions.crypt(p_passwort, extensions.gen_salt('bf', 8))) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('grund', 'vergeben'); end if;
  return public.valentin_admin_sitzung();
end $$;

create or replace function public.valentin_admin_anmelden(p_passwort text) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare z public.valentin_admin;
begin
  select * into z from public.valentin_admin for update;
  if not found then return jsonb_build_object('grund', 'nein'); end if;
  if z.gesperrt_bis > now() then return jsonb_build_object('grund', 'gesperrt'); end if;
  if p_passwort is null or extensions.crypt(p_passwort, z.passwort) <> z.passwort then
    update public.valentin_admin set fehlversuche = case when z.fehlversuche >= 4 then 0 else z.fehlversuche + 1 end,
      gesperrt_bis = case when z.fehlversuche >= 4 then now() + interval '1 minute' end where eins;
    return jsonb_build_object('grund', 'falsch');
  end if;
  update public.valentin_admin set fehlversuche = 0, gesperrt_bis = null where eins;
  return public.valentin_admin_sitzung();
end $$;

-- Überall, wo bisher Delsyn gefragt war
do $$
declare p text; s text; n text;
begin
  foreach p in array array['valentin_leitung(text,text,text)','valentin_schauen(text,text)','valentin_uebersicht(text)','valentin_pause(text,text,boolean)'] loop
    s := pg_get_functiondef(('public.' || p)::regprocedure);
    if s not like '%valentin_ist_leitung%' then
      n := replace(s, 'public.valentin_wer(p_sitzung) is distinct from ''chase''', 'not public.valentin_ist_leitung(p_sitzung)');
      if n = s then raise exception 'nicht gefunden: %', p; end if;
      execute n;
    end if;
  end loop;
  s := pg_get_functiondef('public.valentin_stand(text)'::regprocedure);
  if s like '%''leitung'', f = ''chase''%' then execute replace(s, '''leitung'', f = ''chase''', '''leitung'', false'); end if;
end $$;

revoke all on function public.valentin_ist_leitung(text), public.valentin_admin_da(), public.valentin_admin_sitzung(),
  public.valentin_admin_setzen(text, text), public.valentin_admin_anmelden(text) from public, anon, authenticated;
grant execute on function public.valentin_admin_da(), public.valentin_admin_setzen(text, text), public.valentin_admin_anmelden(text) to anon, authenticated;
