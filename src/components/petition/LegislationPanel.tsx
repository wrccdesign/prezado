import { linkArtigoPlanalto } from '@/lib/linkPlanalto';
import { useState } from 'react';
import { NormativeRadar } from './NormativeRadar';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AVISO_NORMATIVO, NORMAS, citacaoNormativa, type ArtigoNormativo, type NormaCodigo } from '../../../supabase/functions/_shared/normative';

/** Authenticated, bounded lookup; never reads internal legislation tables from the browser. */
export function LegislationPanel({ onCitar, minuta }: { onCitar: (texto: string) => void; minuta?: string }) {
  const { user, session } = useAuth();
  const [consulta, setConsulta] = useState('');
  const [norma, setNorma] = useState<NormaCodigo>('cpc');
  const [busca, setBusca] = useState<{ consulta: string; norma: NormaCodigo } | null>(null);
  const artigos = useQuery({
    queryKey: ['bancada-legislacao', user?.id, busca], enabled: !!busca && !!session, retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('normative-search', { body: busca, headers: { Authorization: `Bearer ${session.access_token}` } });
      if (error) throw new Error('Não foi possível consultar a legislação. Confira sua sessão e tente novamente.');
      return data.artigos as ArtigoNormativo[];
    },
  });
  return <section aria-label="Legislação na Bancada" className="rounded-lg border border-cream-dark bg-white p-4">
    <h2 className="font-serif text-xl font-medium text-navy">Legislação</h2>
    <p className="mt-2 text-sm text-muted-foreground">Consulte um artigo ou termo sem sair da minuta. Exemplo: art. 300 ou tutela de urgência.</p>
    <form className="mt-4 space-y-3" onSubmit={e => { e.preventDefault(); if (consulta.trim().length >= 2) setBusca({ consulta: consulta.trim(), norma }); }}>
      <label className="block text-sm font-medium text-navy">Norma
        <select aria-label="Norma" value={norma} onChange={e => setNorma(e.target.value as NormaCodigo)} className="mt-1 h-10 w-full rounded border border-cream-dark bg-white px-3">
          {Object.entries(NORMAS).map(([c, nome]) => <option key={c} value={c}>{nome}</option>)}
        </select>
      </label>
      <Input aria-label="Artigo ou termo" placeholder="Art. 300 ou tutela de urgência" value={consulta} maxLength={2000} onChange={e => setConsulta(e.target.value)} />
      <Button type="submit" variant="outline" disabled={consulta.trim().length < 2 || artigos.isFetching}>Consultar legislação</Button>
    </form>
    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{AVISO_NORMATIVO}</p>
    <div aria-live="polite" className="mt-4">
      {artigos.isFetching && <p className="text-sm">Consultando legislação...</p>}
      {artigos.isError && <p role="alert" className="text-sm text-destructive">{artigos.error.message}</p>}
      {!artigos.isFetching && artigos.data?.length === 0 && <p className="text-sm">Nenhum artigo encontrado nesta consulta. Tente outro termo ou confira a norma selecionada.</p>}
      {artigos.data?.map(a => <article key={a.id} className="border-t border-cream-dark py-4">
        <h3 className="font-medium text-navy">{NORMAS[a.norma_codigo]}{a.secao === 'adct' ? ', ADCT' : ''}, art. {a.numero}</h3>
        <p className="mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap font-serif text-sm leading-relaxed text-navy">{a.texto}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="sm" variant="outline" onClick={() => onCitar(citacaoNormativa(a))}>Citar artigo na minuta</Button>
          <a className="text-sm underline underline-offset-4" href={linkArtigoPlanalto(a.fonte_url, a.texto)} target="_blank" rel="noopener noreferrer">Conferir no Planalto</a>
        </div>
      </article>)}
    </div>
    {minuta !== undefined && <NormativeRadar minuta={minuta} onCitar={onCitar} />}
  </section>;
}
