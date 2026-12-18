import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { USO_ACOES, inicioDoMesSaoPaulo, montarUsoResumo } from "@/lib/usoResumo";

/** Conta no banco, por ação, o uso do mês e o total da própria conta. */
export function useUsoResumo() {
  const { user, loading } = useAuth();
  const inicio = inicioDoMesSaoPaulo().toISOString();

  return useQuery({
    queryKey: ["uso-resumo", user?.id, inicio],
    enabled: !loading && !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const contar = async (action: string, desde?: string) => {
        let q = supabase.from("usage_tracking").select("id", { count: "exact", head: true })
          .eq("user_id", user!.id).eq("action", action);
        if (desde) q = q.gte("created_at", desde);
        const { count, error } = await q;
        if (error) throw error;
        return [action, count ?? 0] as const;
      };
      const eventos = async () => {
        const { data, error } = await supabase.rpc("uso_eventos_resumo", { p_desde: inicio });
        if (error) throw error;
        return data ?? [];
      };
      const [mes, total, ev] = await Promise.all([
        Promise.all(USO_ACOES.map(a => contar(a.action, inicio))),
        Promise.all(USO_ACOES.map(a => contar(a.action))),
        eventos(),
      ]);
      return montarUsoResumo(Object.fromEntries(mes), Object.fromEntries(total), ev);
    },
  });
}
