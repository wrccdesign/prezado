ALTER POLICY "users read own usage events" ON public.uso_eventos USING ((select auth.uid()) = user_id);
ALTER POLICY "users record own calculation export" ON public.uso_eventos
  WITH CHECK ((select auth.uid()) = user_id AND tipo = 'calculo_exportado' AND quantidade = 1);