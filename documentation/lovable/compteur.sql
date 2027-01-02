-- Le compteur de questions de l'assistant. À faire appliquer par Lovable, une seule fois.
-- Aucune question n'est enregistrée : seulement un code au hasard, un jour et un nombre.

CREATE TABLE public.assistant_usage (
  counter text NOT NULL,
  period date NOT NULL,
  used integer NOT NULL DEFAULT 0 CHECK (used >= 0),
  PRIMARY KEY (counter, period)
);
ALTER TABLE public.assistant_usage ENABLE ROW LEVEL SECURITY;
-- Aucune règle de lecture : ni les visiteurs, ni un compte connecté ne voient cette table.
REVOKE ALL ON public.assistant_usage FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.assistant_usage TO service_role;

-- Compte une question si les trois limites le permettent. Un seul visiteur passe à la fois : deux questions posées au même
-- moment ne peuvent pas prendre la même place.
CREATE FUNCTION public.assistant_take(_visitor uuid, _address text, _is_prepared boolean, _per_day integer, _per_address integer, _per_month integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  _today date := (now() AT TIME ZONE 'utc')::date;
  _month date := date_trunc('month', now() AT TIME ZONE 'utc')::date;
  _day_used integer;
  _address_used integer;
  _month_used integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('assistant_usage'));
  -- Les compteurs des jours passés ne servent plus.
  DELETE FROM public.assistant_usage WHERE period < CASE WHEN counter = 'month' THEN _month ELSE _today END;

  SELECT coalesce(max(used), 0) INTO _day_used FROM public.assistant_usage WHERE counter = 'visitor:' || _visitor AND period = _today;
  SELECT coalesce(max(used), 0) INTO _address_used FROM public.assistant_usage WHERE counter = 'address:' || _address AND period = _today;
  SELECT coalesce(max(used), 0) INTO _month_used FROM public.assistant_usage WHERE counter = 'month' AND period = _month;

  IF _day_used >= _per_day THEN RETURN jsonb_build_object('left', 0, 'closing', 'day'); END IF;
  -- Une question préparée n'appelle pas l'IA : elle compte pour le visiteur, pas pour les limites de l'IA.
  IF NOT _is_prepared AND _month_used >= _per_month THEN RETURN jsonb_build_object('left', _per_day - _day_used, 'closing', 'month'); END IF;
  IF NOT _is_prepared AND _address_used >= _per_address THEN RETURN jsonb_build_object('left', _per_day - _day_used, 'closing', 'busy'); END IF;

  INSERT INTO public.assistant_usage AS u (counter, period, used)
  SELECT c.counter, c.period, 1
  FROM (VALUES ('visitor:' || _visitor, _today), ('address:' || _address, _today), ('month', _month)) AS c (counter, period)
  WHERE c.counter IS NOT NULL AND (NOT _is_prepared OR c.counter = 'visitor:' || _visitor)
  ON CONFLICT (counter, period) DO UPDATE SET used = u.used + 1;

  RETURN jsonb_build_object('left', _per_day - _day_used - 1);
END;
$$;

-- L'IA n'a pas répondu : le visiteur récupère sa question. Les deux autres compteurs ne bougent pas.
CREATE FUNCTION public.assistant_give_back(_visitor uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  UPDATE public.assistant_usage SET used = greatest(used - 1, 0)
  WHERE counter = 'visitor:' || _visitor AND period = (now() AT TIME ZONE 'utc')::date;
$$;

-- Seul le serveur du site peut les appeler.
REVOKE EXECUTE ON FUNCTION public.assistant_take(uuid, text, boolean, integer, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.assistant_give_back(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assistant_take(uuid, text, boolean, integer, integer, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.assistant_give_back(uuid) TO service_role;
