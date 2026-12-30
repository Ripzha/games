-- Die Bestenliste der Tischtennisplatte. Pro Paar steht nur das beste Ergebnis.
-- Eingetragen wird über die Sitzung, die Namen kommen aus der Datenbank.
create table if not exists public.valentin_tischtennis (
  a text not null, b text not null, treffer integer not null check (treffer between 1 and 100000),
  wann timestamptz not null default now(), primary key (a, b)
);
alter table public.valentin_tischtennis enable row level security;
-- Mit welcher Figur das Ergebnis gelang, steht in der Liste hinter dem Gamertag
alter table public.valentin_tischtennis add column if not exists fa text, add column if not exists fb text;
revoke all on public.valentin_tischtennis from public, anon, authenticated;

create or replace function public.valentin_tt_liste()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('a', a, 'b', b, 'fa', fa, 'fb', fb, 'treffer', treffer) order by treffer desc, wann), '[]')
    from (select * from public.valentin_tischtennis order by treffer desc, wann limit 10) x;
$$;

create or replace function public.valentin_tt_eintragen(p_sitzung text, p_partner text, p_treffer integer)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare ich text := public.valentin_wer(p_sitzung); n1 text; n2 text;
  namen constant jsonb := '{"chase":"Delsyn","logan":"Logan","figur3":"Gerda","figur4":"Valentin","figur5":"Maryama","figur6":"Veronika"}';
begin
  if ich is null or p_partner is null or p_partner = ich or p_treffer is null or p_treffer < 1 or p_treffer > 5000 then return null; end if;
  select coalesce(nullif(gamertag, ''), figur) into n1 from public.valentin_spieler where figur = ich;
  select coalesce(nullif(gamertag, ''), figur) into n2 from public.valentin_spieler where figur = p_partner;
  if n1 is null or n2 is null or n1 = n2 then return null; end if;
  insert into public.valentin_tischtennis as t (a, b, treffer, fa, fb) values (least(n1, n2), greatest(n1, n2), p_treffer,
      namen ->> case when n1 = least(n1, n2) then ich else p_partner end, namen ->> case when n1 = least(n1, n2) then p_partner else ich end)
    on conflict (a, b) do update set treffer = excluded.treffer, fa = excluded.fa, fb = excluded.fb, wann = now() where t.treffer < excluded.treffer;
  return public.valentin_tt_liste();
end;
$$;
revoke all on function public.valentin_tt_liste(), public.valentin_tt_eintragen(text, text, integer) from public;
grant execute on function public.valentin_tt_liste(), public.valentin_tt_eintragen(text, text, integer) to anon, authenticated;
