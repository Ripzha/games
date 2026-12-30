-- ======================================================================
-- Wer ausgelost wurde, nur für die Spielleitung
--
--    Zum Testen. Die Übersicht selbst gibt es nicht heraus, erst das
--    Aufklappen im Adminbereich fragt danach. Zum Entfernen den Block
--    «Wer ausgelost wurde» in zuschauen.js streichen und danach
--    drop function public.valentin_taeter(text);
-- ======================================================================
create or replace function public.valentin_taeter(p_sitzung text) returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.valentin_ist_leitung(p_sitzung) then return null; end if;
  return (select jsonb_build_object('runde', nr, 'a', taeter_a, 'b', taeter_b) from public.valentin_runden order by nr desc limit 1);
end $$;
revoke all on function public.valentin_taeter(text) from public, anon, authenticated;
grant execute on function public.valentin_taeter(text) to anon, authenticated;
