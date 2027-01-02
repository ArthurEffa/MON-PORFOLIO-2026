-- Les statistiques de l'assistant, pour la page « Assistant » du back office. À faire appliquer par Lovable, une seule fois,
-- après compteur.sql. Aucun nom, aucune adresse, aucun lien avec le compteur : « talk » est un numéro tiré pour une discussion.

CREATE TABLE public.assistant_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  talk text NOT NULL CHECK (talk ~ '^[0-9a-f]{32}$'),
  kind text NOT NULL CHECK (kind IN ('question', 'went', 'stayed', 'contact', 'wrote', 'invited', 'accepted')),
  subject text CHECK (length(subject) <= 100),
  status text CHECK (length(status) <= 20),
  via text CHECK (length(via) <= 20),
  device text CHECK (length(device) <= 20),
  l text CHECK (length(l) <= 2),
  "left" smallint,
  -- Ce que l'IA a consommé : envoyés, réutilisés, reçus, et réflexion.
  tokens jsonb CHECK (length(tokens::text) <= 200)
);
CREATE INDEX assistant_events_at ON public.assistant_events (at);

-- Le texte d'une question, seulement quand le site n'avait pas la réponse. Il n'est relié à aucune discussion.
CREATE TABLE public.assistant_unanswered (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  question text NOT NULL CHECK (length(question) <= 300),
  about text NOT NULL CHECK (length(about) <= 80)
);

ALTER TABLE public.assistant_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistant_unanswered ENABLE ROW LEVEL SECURITY;
-- Aucune règle de lecture : seul le serveur du site y accède, et il vérifie le compte du propriétaire.
REVOKE ALL ON public.assistant_events, public.assistant_unanswered FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.assistant_events, public.assistant_unanswered TO service_role;

-- Efface ce qui est trop vieux : 30 jours pour les textes, un an pour le reste.
CREATE FUNCTION public.assistant_forget_old()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  DELETE FROM public.assistant_unanswered WHERE at < now() - interval '30 days';
  DELETE FROM public.assistant_events WHERE at < now() - interval '366 days';
$$;

CREATE FUNCTION public.assistant_note(_event jsonb, _unanswered jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM public.assistant_forget_old();
  -- Un robot ne peut pas remplir la base : au-delà, on ne note plus rien jusqu'au lendemain.
  IF (SELECT count(*) FROM public.assistant_events WHERE at > now() - interval '1 day') >= 2000 THEN RETURN; END IF;
  INSERT INTO public.assistant_events (talk, kind, subject, status, via, device, l, "left", tokens)
  VALUES (_event->>'talk', _event->>'kind', _event->>'subject', _event->>'status', _event->>'via', _event->>'device', _event->>'l', (_event->>'left')::smallint, _event->'tokens');
  IF jsonb_typeof(_unanswered) = 'object' THEN
    INSERT INTO public.assistant_unanswered (question, about) VALUES (left(_unanswered->>'question', 300), _unanswered->>'about');
  END IF;
END;
$$;

-- Une seule ligne de résultat : la limite de 1000 lignes de l'API ne coupe rien.
CREATE FUNCTION public.assistant_report(_days integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM public.assistant_forget_old();
  RETURN jsonb_build_object(
    'events', (SELECT coalesce(jsonb_agg(to_jsonb(e) - 'id' ORDER BY e.at), '[]'::jsonb)
               FROM (SELECT * FROM public.assistant_events WHERE at > now() - make_interval(days => _days) ORDER BY at DESC LIMIT 50000) AS e),
    'unanswered', (SELECT coalesce(jsonb_agg(to_jsonb(u) ORDER BY u.at DESC), '[]'::jsonb)
                   FROM public.assistant_unanswered AS u WHERE u.at > now() - make_interval(days => _days))
  );
END;
$$;

CREATE FUNCTION public.assistant_remove_question(_id bigint)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  DELETE FROM public.assistant_unanswered WHERE id = _id;
$$;

REVOKE EXECUTE ON FUNCTION public.assistant_forget_old() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.assistant_note(jsonb, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.assistant_report(integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.assistant_remove_question(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assistant_forget_old() TO service_role;
GRANT EXECUTE ON FUNCTION public.assistant_note(jsonb, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.assistant_report(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.assistant_remove_question(bigint) TO service_role;
