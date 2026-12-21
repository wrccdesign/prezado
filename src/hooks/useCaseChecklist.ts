import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { checklistHash, checklistItems, checklistIdentity, type ChecklistOrigin } from "@/lib/caseChecklist";
import type { Tables } from "@/integrations/supabase/types";
export type CaseChecklistRecord = Tables<"case_checklists">;
export function useCaseChecklist(origin: ChecklistOrigin, title: string, result: unknown, recommendations: unknown, enabled = true, savedKey?: string) {
  const { user } = useAuth();
  const client = useQueryClient();
  const items = checklistItems(recommendations);
  const identity = savedKey ?? checklistIdentity(origin, result);
  const queryKey = ["case-checklist", user?.id, identity];
  const query = useQuery({
    queryKey, enabled: enabled && !!user && items.length > 0,
    queryFn: async (): Promise<CaseChecklistRecord> => {
      const source_key = savedKey ?? await checklistHash(identity);
      const { data, error } = await supabase.from("case_checklists").select("*").eq("user_id", user!.id).eq("source_key", source_key).maybeSingle();
      if (error) throw error;
      return data ?? { user_id: user!.id, source_key, origin, title: title.slice(0, 240) || origin, items, checked: [], created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    },
  });
  const mutation = useMutation({
    mutationFn: async (checked: string[]) => {
      if (!query.data || query.data.user_id !== user?.id) throw new Error("Sessão alterada. Reabra o resultado.");
      const row = { ...query.data, checked, updated_at: new Date().toISOString() };
      const { data, error } = await supabase.from("case_checklists").upsert(row).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: data => {
      client.setQueryData(queryKey, data);
      client.invalidateQueries({ queryKey: ["case-checklists", user?.id] });
    },
  });
  const checked = query.data?.checked ?? [];
  return { items: query.data?.items ?? items, checked, loading: enabled && !!user && items.length > 0 && query.isPending, saving: mutation.isPending, error: query.error || mutation.error, retry: () => { mutation.reset(); return query.refetch(); }, signedIn: !!user,
    toggle: (item: string) => mutation.mutate(checked.includes(item) ? checked.filter(x => x !== item) : [...checked, item]),
  };
}
