import { linkArtigoPlanalto } from '@/lib/linkPlanalto';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { avaliarReferencia, extrairReferencias } from '@/lib/normativeReview';
import { citacaoNormativa, type ArtigoNormativo } from '../../../supabase/functions/_shared/normative';

const mensagens = {
  ambigua: 'Informe a norma na minuta, por exemplo: art. 300 do CPC. Não escolhemos uma lei pelo número.',
  nao_encontrado: 'Não localizado na base consultada. Isso não significa que foi revogado ou que não existe.',
  localizado: 'Referência localizada. O fundamento e a vigência ainda precisam de conferência.',
  trecho_localizado: 'Trecho entre aspas localizado na compilação. Isso não certifica vigência ou aplicação ao caso.',
  trecho_divergente: 'Trecho entre aspas não coincide com a compilação. Pode ser uma paráfrase ou outra redação. Confira a fonte.',
};
export function NormativeRadar({ minuta, onCitar }: { minuta: string; onCitar: (texto: string) => void }) {
  const { user, session } = useAuth();
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const plano = extrairReferencias(snapshot ?? '');
  const revisao = useQuery({
    queryKey: ['revisao-normativa', user?.id, snapshot], enabled: snapshot !== null && !!session, retry: false,
    queryFn: async () => Promise.all(plano.referencias.map(async ref => {
      if (!ref.norma) return { ref, resultado: avaliarReferencia(ref, []) };
      const { data, error } = await supabase.functions.invoke('normative-search', {
        body: { consulta: `${ref.secao === 'adct' ? 'ADCT ' : ''}art. ${ref.numero}`, norma: ref.norma },
        headers: { Authorization: `Bearer ${session!.access_token}` },
      });
      if (error || !Array.isArray(data?.artigos)) throw new Error('Não foi possível concluir a revisão. Tente novamente. Nenhuma referência foi declarada conferida.');
      return { ref, resultado: avaliarReferencia(ref, data.artigos as ArtigoNormativo[]) };
    })),
  });
  const alterada = snapshot !== null && snapshot !== minuta;
  return <section aria-label="Radar de Vigência" className="mt-5 border-t border-cream-dark pt-5">
    <h3 className="font-serif text-xl font-medium text-navy">Radar de Vigência</h3>
    <p className="mt-2 text-sm text-muted-foreground">Revisão de referências na minuta atual, limitada a CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP e CPP. Não certifica vigência, não avalia a tese e não altera a peça automaticamente.</p>
    <Button className="mt-3" variant="outline" disabled={!minuta.trim() || !session || revisao.isFetching} onClick={() => { if (snapshot === minuta) void revisao.refetch(); else setSnapshot(minuta); }}>Revisar artigos citados</Button>
    <div aria-live="polite" className="mt-3 space-y-3">
      {revisao.isFetching && <p className="text-sm">Conferindo referências na compilação...</p>}
      {alterada && <p role="status" className="text-sm text-navy">A minuta mudou. Revise novamente: os resultados abaixo pertencem à versão anterior.</p>}
      {revisao.isError && <p role="alert" className="text-sm text-destructive">{revisao.error.message}</p>}
      {revisao.isSuccess && !revisao.isFetching && <>
        {!plano.referencias.length && <p className="text-sm">Nenhuma referência no formato reconhecido. Use, por exemplo, art. 300 do CPC. Outras leis e formatos não são conferidos por este radar.</p>}
        {!!plano.excedentes && <p className="text-sm">Esta revisão cobre as primeiras 12 referências distintas. {plano.excedentes} ficaram fora desta rodada.</p>}
        {revisao.data.map(({ ref, resultado }) => <article key={ref.chave} className="border-t border-cream-dark py-3">
          <h4 className="font-medium text-navy">{ref.rotulo}</h4>
          <p className="mt-2 text-sm text-muted-foreground">{mensagens[resultado.estado]}</p>
          {ref.trecho && <blockquote className="mt-2 border-l border-cream-dark pl-3 font-serif text-sm">{ref.trecho}</blockquote>}
          {resultado.artigo && <>
            <details className="mt-3 text-sm"><summary className="cursor-pointer text-navy">Ver texto da compilação</summary><p className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap font-serif leading-relaxed">{resultado.artigo.texto}</p></details>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a href={linkArtigoPlanalto(resultado.artigo.fonte_url, resultado.artigo.texto)} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4">Conferir fonte oficial</a>
              <Button size="sm" variant="outline" disabled={alterada} onClick={() => onCitar(citacaoNormativa(resultado.artigo!))}>Inserir texto oficial</Button>
            </div>
          </>}
        </article>)}
      </>}
    </div>
  </section>;
}
