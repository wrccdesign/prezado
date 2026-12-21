import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { openChecklistItems } from "@/lib/caseChecklist";
export interface ChecklistView {
 items: string[]; checked: string[]; loading: boolean; saving: boolean; error: unknown; signedIn: boolean; toggle: (item: string) => void; retry: () => unknown;
}
export function CaseChecklist({ checklist }: { checklist: ChecklistView }) {
  const { items, checked } = checklist;
  const id = useId();
  const count = openChecklistItems(items, checked).length;
  return <section aria-label="O que ainda falta" className="rounded-lg border border-border bg-card p-5 space-y-3">
    <h3 className="font-serif text-xl font-medium">O que ainda falta</h3>
    <p className="text-sm text-muted-foreground">Pontos sugeridos para conferência (lista não exaustiva). Recomendações deste resultado, não uma confirmação de documentos ausentes.</p>
    <p className="text-sm text-muted-foreground">Marcar um ponto significa que você o conferiu. Não certifica recebimento de provas nem suficiência jurídica.</p>
    {checklist.loading ? <p role="status">Carregando marcações…</p> : items.length === 0 ? <p>Nenhum ponto foi sugerido neste resultado. Isso não significa que o caso esteja completo.</p> : <ul className="divide-y divide-border">
      {items.map((item, index) => <li key={item} className="py-3 flex items-start gap-3">
        <Checkbox id={`${id}-${index}`} aria-label={item} checked={checked.includes(item)} disabled={!checklist.signedIn || checklist.saving || !!checklist.error} onCheckedChange={() => checklist.toggle(item)} className="mt-1 shrink-0" />
        <label htmlFor={`${id}-${index}`} className="text-base leading-relaxed break-words cursor-pointer">{item}</label>
      </li>)}
    </ul>}
    <p className="text-sm text-muted-foreground" role="status">{checklist.saving ? "Salvando marcação…" : `${count} ${count === 1 ? "ponto aberto" : "pontos abertos"}. Marcações salvas na sua conta ao marcar ou desmarcar.`}</p>
    {!checklist.signedIn && <p className="text-sm">Entre na sua conta para salvar marcações.</p>}
    {!!checklist.error && <div role="alert" className="text-sm text-destructive">Não foi possível carregar ou salvar as marcações. Nenhum ponto foi dado como conferido por causa desta falha. <Button variant="outline" size="sm" onClick={() => checklist.retry()}>Tentar novamente</Button></div>}
  </section>;
}
