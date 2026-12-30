-- ======================================================================
-- Wer es war, erfährt man am Ende immer
--
--    Die Szene nach dem Schlusstext zeigt es, siehe schluss.js. Das Warum
--    steht weiterhin nur im Text, wenn beide gefunden wurden. Die Texte
--    selbst liegen in der Datenbank. Einspielen nach notiz.sql.
-- ======================================================================
do $$
declare d text := pg_get_functiondef('public.valentin_stand(text)'::regprocedure); alt text := 'case when treffer = 2 then jsonb_build_object(''a'', r.taeter_a, ''b'', r.taeter_b) else ''{}''::jsonb end';
begin
  if position(alt in d) > 0 then execute replace(d, alt, 'jsonb_build_object(''a'', r.taeter_a, ''b'', r.taeter_b)');
  elsif position('jsonb_build_object(''a'', r.taeter_a' in d) = 0 then raise exception 'valentin_stand sieht anders aus als erwartet'; end if;
end $$;
