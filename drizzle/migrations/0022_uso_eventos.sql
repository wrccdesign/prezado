CREATE TABLE public.uso_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('calculo_exportado', 'citacao_conferida', 'citacao_nao_localizada')),
  quantidade integer NOT NULL DEFAULT 1 CHECK (quantidade BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX uso_eventos_user_tipo_created_idx ON public.uso_eventos (user_id, tipo, created_at);

REVOKE ALL ON public.uso_eventos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.uso_eventos TO authenticated;
GRANT INSERT (user_id, tipo) ON public.uso_eventos TO authenticated;
GRANT ALL ON public.uso_eventos TO service_role;

ALTER TABLE public.uso_eventos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users read own usage events" ON public.uso_eventos
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users record own calculation export" ON public.uso_eventos
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND tipo = 'calculo_exportado' AND quantidade = 1);

COMMENT ON TABLE public.uso_eventos IS 'Informational usage events shown in the account summary. Never used for quotas or the hourly burst limit. Clients may only record their own calculo_exportado; citation counts are written by service_role when a Petição or Diagnóstico is generated.';

CREATE FUNCTION public.uso_eventos_resumo(p_desde timestamptz)
RETURNS TABLE(tipo text, mes bigint, total bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT e.tipo,
         COALESCE(SUM(e.quantidade) FILTER (WHERE e.created_at >= p_desde), 0)::bigint,
         COALESCE(SUM(e.quantidade), 0)::bigint
  FROM public.uso_eventos e
  WHERE e.user_id = auth.uid()
  GROUP BY e.tipo
$$;
REVOKE ALL ON FUNCTION public.uso_eventos_resumo(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.uso_eventos_resumo(timestamptz) TO authenticated, service_role;