-- ======================================================================
-- Nochmals Gleichstand in der Stichwahl
--
--    Es wird niemand mehr von selbst ausgelost. Stattdessen öffnet sich
--    eine weitere Stichwahl zwischen denen, die noch gleichauf liegen. Ab
--    der zweiten kann die Spielleitung bewusst das Los entscheiden lassen,
--    sonst kämen zwei, die nur einander wählen können, nie ans Ende.
--    Einspielen nach schluss.sql.
-- ======================================================================
alter table public.valentin_runden add column if not exists stich integer not null default 0;

do $$
declare d text; n text; alt text; neu text;
begin
  d := pg_get_functiondef('public.valentin_leitung(text,text,text)'::regprocedure);
  if position('''gleich''' in d) = 0 then
    n := replace(d, 'set phase = ''stich'', sicher = fest', 'set phase = ''stich'', stich = 1, sicher = fest');
    if n = d then raise exception 'valentin_leitung: Stichwahl nicht gefunden'; end if;
    d := n;
    n := regexp_replace(d, 'else   -- erneut gleichauf.*?end if;', $neu$else   -- erneut gleichauf: die nächste Stichwahl. Die alten Stimmen bleiben unter eigenem Namen liegen.
      update public.valentin_stimmen set wahl = 'stich-' || r.stich where runde = r.nr and wahl = 'stich';
      update public.valentin_runden set stich = r.stich + 1, sicher = r.sicher || fest, kandidaten = gleich, plaetze = platz - cardinality(fest) where nr = r.nr;
      return 'gleich';
    end if;$neu$);
    if n = d then raise exception 'valentin_leitung: Los nicht gefunden'; end if;
    d := n;
    n := replace(d, 'if p_was <> ''weiter'' or r.phase = ''ende'' then return ''nein''; end if;', $neu$if p_was = 'los' then
    if r.phase <> 'stich' or r.stich < 2 then return 'nein'; end if;
    update public.valentin_runden set phase = 'ende', beschuldigt = r.sicher || array(select f from unnest(r.kandidaten) f order by extensions.gen_random_uuid() limit r.plaetze) where nr = r.nr;
    perform public.valentin_zuteilen(r.nr);
    return 'ok';
  end if;
  if p_was <> 'weiter' or r.phase = 'ende' then return 'nein'; end if;$neu$);
    if n = d then raise exception 'valentin_leitung: Anfang nicht gefunden'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('public.valentin_stand(text)'::regprocedure);
  if position('''stich'', r.stich' in d) = 0 then
    n := replace(d, '''sicher'', r.sicher,', '''sicher'', r.sicher, ''stich'', r.stich,');
    if n = d then raise exception 'valentin_stand sieht anders aus als erwartet'; end if;
    execute n;
  end if;
  d := pg_get_functiondef('public.valentin_uebersicht(text)'::regprocedure);
  if position('''stich'', r.stich' in d) = 0 then
    n := replace(d, '''phase'', r.phase,', '''phase'', r.phase, ''stich'', r.stich,');
    if n = d then raise exception 'valentin_uebersicht sieht anders aus als erwartet'; end if;
    execute n;
  end if;
end $$;
