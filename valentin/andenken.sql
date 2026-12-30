-- ======================================================================
-- Souvenirs im Notizbuch
--
--    Wer ein Souvenir anklickt, hat es im Notizbuch, auf jedem Gerät.
--    Es zählt nicht als Fund und gibt keine Erinnerung. Die Namen stehen
--    in andenken.js. Dazu kommt der Fund aus dem Labyrinth, der ebenso
--    wenig zum Fortschritt zählt. Einspielen nach admin.sql.
-- ======================================================================
create or replace function public.valentin_eintragen(p_sitzung text, p_gegenstand text) returns boolean language plpgsql security definer set search_path = ''
as $$
declare f text := public.valentin_wer(p_sitzung); n integer;
begin
  if f is null then return false; end if;
  if p_gegenstand is null or p_gegenstand not in ('headset', 'fund-tuercode', 'andenken-programm', 'andenken-boutique', 'andenken-pleasant-journey',
    'andenken-modeentwurf', 'andenken-farbmuster', 'andenken-camp-firefly', 'andenken-green-fingers', 'andenken-werbeschild', 'andenken-hochzeitspaare', 'extra-labyrinth') then return false; end if;
  select max(nr) into n from public.valentin_runden;
  if p_gegenstand = 'fund-tuercode' and (select count(*) from public.valentin_inventar where runde = n and figur = f
      and gegenstand in ('fund-loewen','fund-kerzen','fund-raetsel','fund-spiegel')) < 4 then return false; end if;
  insert into public.valentin_inventar (runde, figur, gegenstand) values (n, f, p_gegenstand) on conflict do nothing;
  return true;
end $$;
