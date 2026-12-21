import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCaseChecklist, type CaseChecklistRecord } from "@/hooks/useCaseChecklist";
import { CaseChecklist } from "@/components/CaseChecklist";
import { Button } from "@/components/ui/button";
import type { ChecklistOrigin } from "@/lib/caseChecklist";
function SavedRow({ row }: { row: CaseChecklistRecord }) {
 const checklist = useCaseChecklist(row.origin as ChecklistOrigin, row.title, null, row.items, true, row.source_key);
 return <div className="space-y-2"><h3 className="font-medium">{row.title}</h3><p className="text-sm text-muted-foreground">{row.origin}, atualizado em {new Date(row.updated_at).toLocaleDateString("pt-BR")}</p><CaseChecklist checklist={checklist} /></div>;
}
export function SavedCaseChecklists() {
 const { user } = useAuth();
 const [page, setPage] = useState(0);
 const query = useQuery({ queryKey: ["case-checklists", user?.id, page], enabled: !!user, queryFn: async () => {
  const { data, error } = await supabase.from("case_checklists").select("*").eq("user_id", user!.id).order("updated_at", { ascending: false }).order("source_key").range(page * 10, page * 10 + 10);
  if (error) throw error;
  return data;
 }});
 return <section className="mt-8 space-y-5" aria-label="Conferências salvas"><h2 className="font-serif text-2xl font-medium">Conferências salvas</h2><p className="text-sm text-muted-foreground">Listas em que você marcou ou desmarcou pontos. Não substituem o resultado original nem geram uma nova análise.</p>
 {query.isPending ? <p role="status">Carregando conferências…</p> : query.isError ? <div role="alert">Não foi possível carregar as conferências. <Button variant="outline" onClick={() => query.refetch()}>Tentar novamente</Button></div> : query.data.length === 0 ? <p>Nenhuma conferência salva.</p> : query.data.slice(0, 10).map(row => <SavedRow key={row.source_key} row={row} />)}
 <div className="flex gap-3"><Button variant="outline" disabled={page === 0 || query.isFetching} onClick={() => setPage(p => p - 1)}>Conferências anteriores</Button><Button variant="outline" disabled={!query.data || query.data.length <= 10 || query.isFetching} onClick={() => setPage(p => p + 1)}>Mais conferências</Button></div></section>;
}
