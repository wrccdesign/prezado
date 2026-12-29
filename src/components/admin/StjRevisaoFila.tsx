import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export const SELO_STJ = "Fonte: STJ – Dados Abertos (CC-BY)";
const POR_PAGINA = 10;
type Situacao = "pendente" | "sem_ajuste" | "exige_ajuste";
const SITUACOES: { id: Situacao; label: string }[] = [
  { id: "pendente", label: "Aguardam avaliação" },
  { id: "exige_ajuste", label: "Exigem ajuste" },
  { id: "sem_ajuste", label: "Sem ajuste" },
];
const MOTIVO: Record<string, string> = {
  tema: "Tema",
  tese_juridica: "Tese jurídica",
  lei_monitorada: "Cita artigo usado no site",
};

interface Acordao {
  numero_processo: string | null; numero_registro: string; sigla_classe: string | null; nome_orgao_julgador: string | null;
  ministro_relator: string | null; data_decisao: string | null; data_publicacao: string | null; ementa: string;
  tese_juridica: string | null; tema: string | null; arquivo_origem: string; fonte_url: string; ingerido_em: string;
  privacidade_pendente: boolean;
}
interface Item {
  id: string; motivos: string[]; dispositivos: string[]; status: Situacao; nota: string;
  decidido_em: string | null; reaberto_em: string | null; stj_acordaos: Acordao;
}
interface Execucao {
  id: string; origem: string; status: string; iniciado_em: string; paginas_lidas: number; itens_novos: number;
  itens_atualizados: number; itens_fila: number; arquivos_lidos: { arquivo: string; orgao: string; novos: number }[];
  erros: { etapa: string; alvo: string; mensagem: string }[];
}

const dia = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "sem data");
const quando = (d: string) => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
const STATUS_EXEC: Record<string, string> = {
  em_andamento: "Em andamento", concluida: "Concluída", concluida_com_erros: "Concluída com erros", falhou: "Falhou",
};

export function StjRevisaoFila({ isAdmin }: { isAdmin: boolean }) {
  const [params, setParams] = useSearchParams();
  const client = useQueryClient();
  const { toast } = useToast();
  const [notas, setNotas] = useState<Record<string, string>>({});
  const [erro, setErro] = useState<{ id: string; mensagem: string } | null>(null);

  const situacao = (SITUACOES.find((s) => s.id === params.get("situacao"))?.id ?? "pendente") as Situacao;
  const pagina = Math.max(1, Number.parseInt(params.get("pagina") ?? "1", 10) || 1);
  const mudar = (campos: Record<string, string>) =>
    setParams((prev) => { const next = new URLSearchParams(prev); Object.entries(campos).forEach(([k, v]) => next.set(k, v)); return next; });

  const fila = useQuery({
    queryKey: ["stj-revisao", situacao, pagina],
    queryFn: async () => {
      const de = (pagina - 1) * POR_PAGINA;
      const { data, error, count } = await supabase
        .from("stj_revisao_itens")
        .select("id, motivos, dispositivos, status, nota, decidido_em, reaberto_em, stj_acordaos(numero_processo, numero_registro, sigla_classe, nome_orgao_julgador, ministro_relator, data_decisao, data_publicacao, ementa, tese_juridica, tema, arquivo_origem, fonte_url, ingerido_em, privacidade_pendente)", { count: "exact" })
        .eq("status", situacao)
        .order("criado_em", { ascending: false }).order("id")
        .range(de, de + POR_PAGINA - 1);
      if (error) throw error;
      return { itens: (data ?? []) as unknown as Item[], total: count ?? 0 };
    },
  });

  const execucoes = useQuery({
    queryKey: ["stj-execucoes"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stj_ingestao_execucoes")
        .select("id, origem, status, iniciado_em, paginas_lidas, itens_novos, itens_atualizados, itens_fila, arquivos_lidos, erros")
        .order("iniciado_em", { ascending: false }).limit(8);
      if (error) throw error;
      return (data ?? []) as unknown as Execucao[];
    },
  });

  const decidir = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Exclude<Situacao, "pendente"> }) => {
      const nota = (notas[id] ?? "").trim();
      if (status === "exige_ajuste" && nota.length < 10) throw new Error("Descreva o ajuste necessário, com pelo menos 10 caracteres.");
      const { error } = await supabase.rpc("stj_registrar_revisao", { p_item_id: id, p_status: status, p_nota: nota });
      if (error) throw error;
      return status;
    },
    onMutate: () => setErro(null),
    onSuccess: (status) => {
      toast({
        title: status === "sem_ajuste" ? "Avaliação registrada: sem ajuste" : "Avaliação registrada: exige ajuste",
        description: "Nada foi alterado em calculadoras, modelos ou guias.",
      });
      client.invalidateQueries({ queryKey: ["stj-revisao"] });
    },
    onError: (e: Error, v) => setErro({ id: v.id, mensagem: e.message }),
  });

  const total = fila.data?.total ?? 0;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <div className="mt-10 space-y-6">
      <section aria-labelledby="stj-fila" className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
        <h2 id="stj-fila" className="text-h2">Decisões do STJ para avaliar</h2>
        <p className="mt-3 max-w-[60ch] text-navy/70">
          Entram aqui os acórdãos novos com tema, tese jurídica ou citação de artigo em que calculadoras e guias se apoiam.
          A avaliação só registra a sua conclusão. Nenhuma calculadora, modelo ou guia muda sozinho.
        </p>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Situação">
          {SITUACOES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === situacao}
              onClick={() => mudar({ situacao: s.id, pagina: "1" })}
              className={`rounded border px-3 py-1.5 text-sm transition-colors duration-150 ${s.id === situacao ? "border-navy bg-navy text-cream" : "border-navy/25 hover:bg-cream"}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {fila.isLoading && <p className="mt-6 text-navy/70">Carregando a fila.</p>}
        {fila.isError && <p className="mt-6 text-destructive">Não foi possível carregar a fila. Recarregue a página.</p>}
        {fila.data && total === 0 && <p className="mt-6 text-navy/70">Nenhuma decisão nesta situação.</p>}

        {fila.data && total > 0 && (
          <>
            <p className="mt-6 text-sm tabular-nums text-navy/70">{total} {total === 1 ? "decisão" : "decisões"}, página {pagina} de {paginas}</p>
            <ol className="mt-3 divide-y divide-cream-dark border-y border-cream-dark">
              {fila.data.itens.map((item) => {
                const a = item.stj_acordaos;
                return (
                  <li key={item.id} className="py-6">
                    <p className="text-sm text-navy/70">{item.motivos.map((m) => MOTIVO[m] ?? m).join(", ")}</p>
                    <h3 className="text-h3 mt-1">
                      {[a.sigla_classe, a.numero_processo].filter(Boolean).join(" ") || "Acórdão"}, {a.nome_orgao_julgador ?? "órgão não informado"}
                    </h3>
                    <p className="mt-1 text-sm text-navy/70">
                      Relator: {a.ministro_relator ?? "não informado"}. Decisão em {dia(a.data_decisao)}, publicação em {dia(a.data_publicacao)}. Registro <span className="font-mono">{a.numero_registro}</span>.
                    </p>
                    {a.tema && <p className="mt-3 whitespace-pre-line text-sm"><span className="font-medium">Tema: </span>{a.tema}</p>}
                    {item.dispositivos.length > 0 && <p className="mt-2 text-sm"><span className="font-medium">Artigos usados no site: </span>{item.dispositivos.join("; ")}</p>}
                    {a.tese_juridica && (
                      <div className="mt-3">
                        <p className="text-sm font-medium">Tese jurídica</p>
                        <p className="mt-1 max-w-[68ch] whitespace-pre-line font-serif leading-[1.6]">{a.tese_juridica}</p>
                      </div>
                    )}
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm underline underline-offset-2">Ler a ementa como veio do STJ</summary>
                      <p className="mt-2 max-w-[68ch] whitespace-pre-line font-serif leading-[1.6]">{a.ementa}</p>
                    </details>
                    <p className="mt-3 text-sm text-navy/70">
                      {SELO_STJ}. Arquivo {a.arquivo_origem}, lido em {quando(a.ingerido_em)}.{" "}
                      <a className="underline underline-offset-2" href={a.fonte_url} target="_blank" rel="noreferrer">Abrir a fonte oficial</a>
                    </p>
                    {a.privacidade_pendente && (
                      <p className="mt-2 text-sm text-warning">Esta ementa tem sinal de dado pessoal sensível e fica fora da publicação até conferência.</p>
                    )}

                    {item.status === "pendente" ? (
                      <div className="mt-4 max-w-[60ch]">
                        {item.reaberto_em && <p className="mb-2 text-sm text-warning">Reaberta em {quando(item.reaberto_em)} porque o STJ atualizou este registro.</p>}
                        <label htmlFor={`nota-${item.id}`} className="text-sm font-medium">Nota da avaliação</label>
                        <Textarea
                          id={`nota-${item.id}`}
                          className="mt-1"
                          rows={2}
                          maxLength={4000}
                          value={notas[item.id] ?? ""}
                          onChange={(e) => setNotas((n) => ({ ...n, [item.id]: e.target.value }))}
                          placeholder="Obrigatória quando exige ajuste: o que mudar e onde."
                        />
                        {erro?.id === item.id && <p role="alert" className="mt-2 text-sm text-destructive">{erro.mensagem}</p>}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button type="button" variant="outline" disabled={decidir.isPending} onClick={() => decidir.mutate({ id: item.id, status: "sem_ajuste" })}>Sem ajuste</Button>
                          <Button type="button" variant="outline" disabled={decidir.isPending} onClick={() => decidir.mutate({ id: item.id, status: "exige_ajuste" })}>Exige ajuste</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm">
                        <span className="font-medium">{item.status === "sem_ajuste" ? "Sem ajuste" : "Exige ajuste"}</span>
                        {item.decidido_em && `, avaliado em ${quando(item.decidido_em)}`}.{item.nota && ` ${item.nota}`}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            {paginas > 1 && (
              <div className="mt-4 flex gap-2">
                <Button type="button" variant="outline" disabled={pagina <= 1} onClick={() => mudar({ pagina: String(pagina - 1) })}>Página anterior</Button>
                <Button type="button" variant="outline" disabled={pagina >= paginas} onClick={() => mudar({ pagina: String(pagina + 1) })}>Próxima página</Button>
              </div>
            )}
          </>
        )}
      </section>

      {isAdmin && (
        <section aria-labelledby="stj-coletas" className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
          <h2 id="stj-coletas" className="text-h3">Coletas do STJ</h2>
          <p className="mt-2 max-w-[60ch] text-sm text-navy/70">
            A coleta roda no dia 16 de cada mês, lê as páginas dos conjuntos no Portal de Dados Abertos e baixa só arquivos novos, com 10 segundos entre acessos.
          </p>
          {execucoes.isError && <p className="mt-4 text-destructive">Não foi possível carregar o registro das coletas.</p>}
          {execucoes.data && execucoes.data.length === 0 && <p className="mt-4 text-navy/70">Nenhuma coleta registrada.</p>}
          {execucoes.data && execucoes.data.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-cream-dark">
                    <th className="py-2 pr-4 font-medium">Início</th>
                    <th className="py-2 pr-4 font-medium">Situação</th>
                    <th className="py-2 pr-4 font-medium">Arquivos lidos</th>
                    <th className="py-2 pr-4 text-right font-medium">Novos</th>
                    <th className="py-2 pr-4 text-right font-medium">Atualizados</th>
                    <th className="py-2 pr-4 text-right font-medium">Para a fila</th>
                    <th className="py-2 font-medium">Erros</th>
                  </tr>
                </thead>
                <tbody>
                  {execucoes.data.map((x) => (
                    <tr key={x.id} className="border-b border-cream-dark align-top last:border-b-0">
                      <td className="py-2 pr-4 tabular-nums">{quando(x.iniciado_em)}</td>
                      <td className="py-2 pr-4">{STATUS_EXEC[x.status] ?? x.status}</td>
                      <td className="py-2 pr-4">{x.arquivos_lidos.length ? x.arquivos_lidos.map((f) => `${f.orgao}, ${f.arquivo}`).join("; ") : `Nenhum, ${x.paginas_lidas} páginas lidas`}</td>
                      <td className="py-2 pr-4 text-right tabular-nums">{x.itens_novos}</td>
                      <td className="py-2 pr-4 text-right tabular-nums">{x.itens_atualizados}</td>
                      <td className="py-2 pr-4 text-right tabular-nums">{x.itens_fila}</td>
                      <td className="py-2">{x.erros.length ? x.erros.map((e) => `${e.alvo}: ${e.mensagem}`).join("; ") : "Nenhum"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
