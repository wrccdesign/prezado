import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { requestUsage } from "@/lib/usageRequest";

export interface UsageAction {
  action: string;
  label: string;
  used: number;
  limit: number;
}

export interface UsageSummaryData {
  plan: "free" | "profissional" | "escritorio" | "admin";
  environment: "sandbox" | "live";
  /** Início do mês-calendário (America/Sao_Paulo). */
  period_start: string;
  /** Primeiro dia do mês seguinte — quando as cotas renovam. */
  renews_at: string;
  actions: UsageAction[];
}

export function useUsage() {
  const { user, session, loading } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["usage-summary", user?.id],
    enabled: !loading && !!user && !!session?.access_token,
    staleTime: 30_000,
    retry: false,
    queryFn: async () => {
      if (!user) return null;
      return requestUsage<UsageSummaryData>(
        user.id,
        () => supabase.auth.getSession(),
        () => supabase.auth.refreshSession(),
        (token) => supabase.functions.invoke("usage-summary", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
    },
  });


  // Páginas que consomem uso disparam este evento para atualizar os contadores.
  useEffect(() => {
    const handler = () => queryClient.invalidateQueries({ queryKey: ["usage-summary"] });
    window.addEventListener("refetch-usage", handler);
    return () => window.removeEventListener("refetch-usage", handler);
  }, [queryClient]);

  return query;
}

export function notifyUsageConsumed() {
  window.dispatchEvent(new Event("refetch-usage"));
}
