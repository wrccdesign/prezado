import { useId, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import NotFound from "./NotFound";
import { formatDateBR } from "@/lib/date";
import {
  ROTULO_FONTE_STJ, SELO_STJ, STJ_ORGAOS, URL_SCON_STJ,
  citacaoStj, jsonLdAcordaoStj, jsonLdListaStj, nomeProprio, processoStj, publicacaoStj, registroStj,
  type StjAcordao, type StjOrgao,
} from "@/lib/stjAcordaos";
import { abrirAcordaoStj, buscarAcordaosStj } from "@/lib/stjAcordaosApi";
import { SITE_URL } from "virtual:runtime-route-meta";

export const STJ_HEADING = "Jurisprudência do STJ: ementas dos acórdãos";
const POR_PAGINA = 10;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const linkClass = "text-navy underline underline-offset-4 hover:text-gold";

async function copiar(texto: string, aviso: string) {
  try { await navigator.clipboard.writeText(texto); toast.success(aviso); }
  catch { toast.error("Não foi possível copiar. Selecione o texto e copie manualmente."); }
}

export function ConsultarNoStj({ acordao: a }: { acordao: StjAcordao }) {
  const campoId = useId();
  const [copiando, setCopiando] = useState(false);
  const [copiaManual, setCopiaManual] = useState(false);
  const termo = processoStj(a) || registroStj(a.numero_registro);

  const consultar = async () => {
    setCopiando(true);
    setCopiaManual(false);
    try {
      await navigator.clipboard.writeText(termo);
    } catch {
      setCopiaManual(true);
      setCopiando(false);
      return;
    }
    setCopiando(false);
    toast.success("Cole na busca do STJ");
    window.open(URL_SCON_STJ, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-w-0 max-w-full">
      <button type="button" className={`${linkClass} disabled:opacity-60`} disabled={copiando || !termo} onClick={consultar}>Consultar no STJ</button>
      {copiaManual && (
        <div className="mt-3" role="alert">
          <label htmlFor={campoId} className="block text-note text-navy">Copie e cole na busca do STJ</label>
          <Input id={campoId} value={termo} readOnly onFocus={e => e.currentTarget.select()} onClick={e => e.currentTarget.select()} className="mt-2 w-full rounded border-cream-dark bg-white text-navy" />
        </div>
      )}
    </div>
  );
}

function Selo({ fonte }: { fonte: string }) {
  return (
    <p className="text-note text-navy/70">
      {SELO_STJ}.{" "}
      <a href={fonte} target="_blank" rel="noopener noreferrer" className={linkClass}>{ROTULO_FONTE_STJ}</a>{" "}
      (arquivo mensal da turma).
    </p>
  );
}

function Lista() {
  const [params, setParams] = useSearchParams();
  const consulta = params.get("q")?.trim() ?? "";
  const orgao = STJ_ORGAOS.find(o => o === params.get("orgao")) as StjOrgao | undefined;
  const pagina = Math.max(1, Number.parseInt(params.get("pagina") ?? "1", 10) || 1);
  const [texto, setTexto] = useState(consulta);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["stj-acordaos", consulta, orgao ?? "", pagina],
    queryFn: () => buscarAcordaosStj({ consulta, orgao, pagina, por_pagina: POR_PAGINA }),
    placeholderData: prev => prev,
    staleTime: 10 * 60 * 1000,
  });

  const atualizar = (mudancas: Record<string, string | null>) => setParams(prev => {
    const next = new URLSearchParams(prev);
    for (const [k, v] of Object.entries(mudancas)) { if (v) next.set(k, v); else next.delete(k); }
    return next;
  });
  const paginas = data ? Math.max(1, Math.ceil(data.total / POR_PAGINA)) : 1;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-navy font-sans">
      <AppHeader />
      <SEO
        title={`${STJ_HEADING} | Honorífico`}
        description="Ementas dos acórdãos do STJ publicadas no Portal de Dados Abertos, exibidas como vieram, com órgão julgador, relator, data e link da fonte."
        path="/jurisprudencia/stj"
        jsonLd={jsonLdListaStj(data?.itens ?? [], SITE_URL)}
      />
      <main className="flex-1">
        <section className="py-12 md:py-16" aria-labelledby="stj-heading">
          <div className="container max-w-[1120px] px-4 sm:px-6">
            <p className="text-note text-navy/60"><Link to="/jurisprudencia" className="underline-offset-4 hover:underline">Jurisprudência</Link>, STJ</p>
            <h1 id="stj-heading" className="mt-4 max-w-[20ch] text-h1">{STJ_HEADING}</h1>
            <p className="mt-5 max-w-[60ch] text-body-serif text-navy/80">
              Ementas publicadas pelo próprio STJ no Portal de Dados Abertos, exibidas como vieram, sem resumo por IA. O acervo começa em novembro de 2026 e recebe os arquivos novos uma vez por mês.
            </p>
            <form
              className="mt-8 grid gap-3 rounded-lg border border-cream-dark bg-white p-5 sm:p-6 lg:max-w-[880px] lg:grid-cols-[minmax(0,1fr)_220px_auto]"
              onSubmit={e => { e.preventDefault(); atualizar({ q: texto.trim() || null, pagina: null }); }}
            >
              <Input
                aria-label="Termos da ementa"
                value={texto}
                onChange={e => setTexto(e.target.value)}
                maxLength={200}
                placeholder="Ex.: honorários de sucumbência, 2025/0195735-4 ou DJEN, 30/11/2026"
                className="h-12 min-w-0 rounded border-cream-dark bg-white font-sans text-navy placeholder:text-navy/50 focus-visible:ring-gold"
              />
              <Select value={orgao ?? "todos"} onValueChange={v => atualizar({ orgao: v === "todos" ? null : v, pagina: null })}>
                <SelectTrigger aria-label="Órgão julgador" className="h-12 rounded border-cream-dark bg-white text-sm text-navy focus:ring-gold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os órgãos</SelectItem>
                  {STJ_ORGAOS.map(o => <SelectItem key={o} value={o}>{nomeProprio(o)}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button type="submit" className="h-12 bg-gold px-8 text-navy hover:bg-gold-light">Buscar</Button>
            </form>
            <p className="mt-3 max-w-[60ch] text-note text-navy/60">Busque por termos da ementa ou da tese, pelo número de registro do STJ ou pela data de publicação. Não encontrar aqui não significa que a decisão não existe.</p>
          </div>
        </section>

        <section className="border-t border-cream-dark" aria-label="Acórdãos do STJ">
          <div className="container max-w-[1120px] px-4 py-12 sm:px-6 md:py-16">
            {isLoading && <p className="text-note text-navy/70" role="status">Carregando acórdãos</p>}
            {isError && <p className="rounded-lg border border-cream-dark bg-white p-5 text-navy/80" role="alert">A consulta aos acórdãos do STJ está indisponível. Tente novamente em instantes.</p>}
            {data && (
              <>
                <h2 className="sr-only">Resultados</h2>
                <p className="text-note text-navy/70" aria-live="polite">
                  {data.total === 0
                    ? "Nenhum acórdão com todos esses termos."
                    : `${data.total.toLocaleString("pt-BR")} ${data.total === 1 ? "acórdão" : "acórdãos"}${consulta ? ` com "${consulta}"` : ", dos mais recentes para os mais antigos"}${orgao ? `, ${nomeProprio(orgao)}` : ""}`}
                </p>
                {data.itens.length > 0 && (
                  <ul className={`mt-6 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}>
                    {data.itens.map(a => {
                      const pub = publicacaoStj(a.data_publicacao_original, a.data_publicacao);
                      const reg = registroStj(a.numero_registro);
                      const metadados = [
                        reg ? `Registro STJ: ${reg}` : "",
                        a.data_decisao ? `Julgamento: ${formatDateBR(a.data_decisao)}` : "",
                        pub ? `Publicação: ${pub}` : "",
                      ].filter(Boolean);
                      return (
                        <li key={a.id} className="bg-white p-5 sm:p-6">
                          <p className="text-sm font-medium text-navy">{["STJ", nomeProprio(a.nome_orgao_julgador)].filter(Boolean).join(", ")}</p>
                          <Link to={`/jurisprudencia/stj/${a.id}`} className="group mt-2 block">
                            <p className="line-clamp-4 max-w-[68ch] text-body-serif text-navy transition-colors duration-150 group-hover:text-gold">{a.ementa}</p>
                          </Link>
                          <p className="mt-3 text-note tabular-nums text-navy/70">
                            {[processoStj(a), a.ministro_relator ? `Rel. ${nomeProprio(a.ministro_relator)}` : ""].filter(Boolean).join(", ")}
                          </p>
                          {metadados.length > 0 && (
                            <p className="mt-1 text-note tabular-nums text-navy/70">{metadados.join(", ")}</p>
                          )}
                          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-note">
                            <Link to={`/jurisprudencia/stj/${a.id}`} className={linkClass}>Ver ementa completa</Link>
                            <ConsultarNoStj acordao={a} />
                            <button type="button" className={linkClass} onClick={() => copiar(citacaoStj(a), "Citação copiada")}>Citar</button>
                          </div>
                          <div className="mt-3"><Selo fonte={a.fonte_url} /></div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {paginas > 1 && (
                  <nav aria-label="Páginas de resultados" className="mt-8 flex flex-wrap items-center gap-4 text-note">
                    <Button variant="outline" disabled={pagina <= 1} onClick={() => atualizar({ pagina: pagina > 2 ? String(pagina - 1) : null })} className="h-11 rounded border-navy/25 bg-white text-navy hover:bg-cream">Anterior</Button>
                    <span className="tabular-nums text-navy/70">Página {Math.min(pagina, paginas).toLocaleString("pt-BR")} de {paginas.toLocaleString("pt-BR")}</span>
                    <Button variant="outline" disabled={pagina >= paginas} onClick={() => atualizar({ pagina: String(pagina + 1) })} className="h-11 rounded border-navy/25 bg-white text-navy hover:bg-cream">Próxima</Button>
                  </nav>
                )}
              </>
            )}
            <p className="mt-10 max-w-[68ch] border-t border-cream-dark pt-6 text-note text-navy/60">
              A ementa é um resumo oficial e não substitui o inteiro teor do acórdão. Antes de citar, confira o julgado no STJ. Acórdãos com sinal de dado pessoal ficam fora desta página até a conferência.
            </p>
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}

function Detalhe({ id }: { id: string }) {
  const { data: a, isLoading, isError } = useQuery({ queryKey: ["stj-acordao", id], queryFn: () => abrirAcordaoStj(id), staleTime: 10 * 60 * 1000 });
  if (!isLoading && !isError && a === null) return <NotFound />;
  const titulo = a ? `${processoStj(a) || "Acórdão"}, STJ` : "Acórdão do STJ";
  const dados: Array<[string, string]> = a ? ([
    ["Órgão julgador", nomeProprio(a.nome_orgao_julgador)],
    ["Relator", nomeProprio(a.ministro_relator)],
    ["Julgamento", a.data_decisao ? formatDateBR(a.data_decisao) : ""],
    ["Publicação", publicacaoStj(a.data_publicacao_original, a.data_publicacao)],
    ["Registro STJ", registroStj(a.numero_registro)],
  ] as Array<[string, string]>).filter(([, v]) => v) : [];
  return (
    <div className="min-h-screen flex flex-col bg-cream text-navy font-sans">
      <AppHeader />
      <SEO
        title={`${titulo} | Honorífico`}
        description="Ementa do acórdão do STJ como publicada no Portal de Dados Abertos, com órgão julgador, relator, data e link da fonte."
        path={`/jurisprudencia/stj/${id}`}
        jsonLd={a ? jsonLdAcordaoStj(a, SITE_URL) : undefined}
      />
      <Helmet><meta name="robots" content="noindex, follow" /></Helmet>
      <main className="flex-1">
        <div className="container max-w-[1120px] px-4 py-12 sm:px-6 md:py-16">
          <p className="text-note text-navy/60">
            <Link to="/jurisprudencia" className="underline-offset-4 hover:underline">Jurisprudência</Link>,{" "}
            <Link to="/jurisprudencia/stj" className="underline-offset-4 hover:underline">STJ</Link>
          </p>
          {isLoading && <p className="mt-6 text-note text-navy/70" role="status">Carregando acórdão</p>}
          {isError && <p className="mt-6 rounded-lg border border-cream-dark bg-white p-5 text-navy/80" role="alert">A consulta aos acórdãos do STJ está indisponível. Tente novamente em instantes.</p>}
          {a && (
            <article>
              <h1 className="mt-4 text-h1 tabular-nums">{processoStj(a) || "Acórdão do STJ"}</h1>
              <dl className="mt-8 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2 lg:grid-cols-5">
                {dados.map(([rotulo, valor]) => (
                  <div key={rotulo} className="bg-white p-4">
                    <dt className="text-note text-navy/60">{rotulo}</dt>
                    <dd className="mt-1 font-medium tabular-nums text-navy">{valor}</dd>
                  </div>
                ))}
              </dl>

              <section className="mt-12" aria-labelledby="ementa-heading">
                <h2 id="ementa-heading" className="text-h2">Ementa</h2>
                <p className="mt-5 max-w-[68ch] text-body-serif text-navy">{a.ementa}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-note">
                  <button type="button" className={linkClass} onClick={() => copiar(`${a.ementa}\n\n${citacaoStj(a)}\n${SELO_STJ}: ${a.fonte_url}`, "Ementa copiada")}>Copiar ementa</button>
                  <ConsultarNoStj acordao={a} />
                  <button type="button" className={linkClass} onClick={() => copiar(citacaoStj(a), "Citação copiada")}>Citar</button>
                </div>
                <div className="mt-4"><Selo fonte={a.fonte_url} /></div>
              </section>

              {a.tese_juridica && (
                <section className="mt-12 border-t border-cream-dark pt-8" aria-labelledby="tese-heading">
                  <h2 id="tese-heading" className="text-h3">Tese jurídica</h2>
                  <p className="mt-3 max-w-[68ch] text-body-serif text-navy/90">{a.tese_juridica}</p>
                </section>
              )}
              {a.tema && (
                <section className="mt-10 border-t border-cream-dark pt-8" aria-labelledby="tema-heading">
                  <h2 id="tema-heading" className="text-h3">Tema</h2>
                  <p className="mt-3 max-w-[68ch] whitespace-pre-line text-navy/80">{a.tema}</p>
                </section>
              )}
              {!!a.referencias_legislativas?.length && (
                <section className="mt-10 border-t border-cream-dark pt-8" aria-labelledby="refs-heading">
                  <h2 id="refs-heading" className="text-h3">Referências legislativas indicadas pelo STJ</h2>
                  <ul className="mt-4 grid gap-3">
                    {a.referencias_legislativas.map((r, i) => <li key={i} className="max-w-[68ch] whitespace-pre-line text-note text-navy/80">{r}</li>)}
                  </ul>
                </section>
              )}
              <p className="mt-12 max-w-[68ch] border-t border-cream-dark pt-6 text-note text-navy/60">
                A ementa é um resumo oficial e não substitui o inteiro teor do acórdão. Antes de citar, confira o julgado no STJ pelo número do processo.
              </p>
            </article>
          )}
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

export default function JurisprudenciaStj() {
  const { id } = useParams();
  if (id === undefined) return <Lista />;
  return UUID.test(id) ? <Detalhe id={id} /> : <NotFound />;
}
