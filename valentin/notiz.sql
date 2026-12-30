-- ======================================================================
-- Erzähl ichs der Gruppe? Ja oder Nein
--
--    Ja läuft über valentin_teilen und steht danach bei allen. Nein merkt
--    sich nur, dass man die Beobachtung für sich behalten will. Ohne Kreuz
--    ist noch nichts entschieden. Einspielen nach andenken.sql.
-- ======================================================================
alter table public.valentin_beobachtungen add column if not exists behalten boolean not null default false;

create or replace function public.valentin_behalten(p_sitzung text, p_karte text, p_behalten boolean) returns boolean language plpgsql security definer set search_path = ''
as $$
declare n integer;
begin
  update public.valentin_beobachtungen b set behalten = coalesce(p_behalten, false) from public.valentin_spieler s
   where s.konto = b.konto and s.figur = public.valentin_wer(p_sitzung) and b.karte = p_karte and not b.geteilt
     and b.runde = (select max(nr) from public.valentin_runden)
     and (b.akt - 1) * 3 + b.platz <= public.valentin_offen(b.runde, s.figur);
  get diagnostics n = row_count; return n > 0;
end $$;
grant execute on function public.valentin_behalten(text, text, boolean) to anon, authenticated;

-- Der eigene Stand gibt das Kreuz mit zurück
do $$
declare d text := pg_get_functiondef('public.valentin_stand(text)'::regprocedure);
begin
  if position('''behalten''' in d) = 0 then
    if position('''geteilt'', b.geteilt)' in d) = 0 then raise exception 'valentin_stand sieht anders aus als erwartet'; end if;
    execute replace(d, '''geteilt'', b.geteilt)', '''geteilt'', b.geteilt, ''behalten'', b.behalten)');
  end if;
end $$;
