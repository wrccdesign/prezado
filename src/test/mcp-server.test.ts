import { beforeEach, describe, expect, it, vi } from "vitest";

const { invoke, rpc, maybeSingle } = vi.hoisted(() => ({ invoke: vi.fn(), rpc: vi.fn(), maybeSingle: vi.fn() }));
vi.mock("@/lib/mcp/supabase", () => ({
  supabaseForUser: () => ({
    functions: { invoke },
    rpc,
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
  }),
}));

import mcpServer from "@/lib/mcp/index";
import { CAMINHO_CORRECAO } from "@/lib/mcp/tools/calcular-correcao";
import { CORRECAO_BASE_PATH } from "@/seo/correcaoIndices";
import { ROTULO_NOTA } from "@/lib/mcp/conferencia";
import { LIMITE_TEXTO } from "@/lib/mcp/decisao";

const toolNames = mcpServer.tools.map((tool) => tool.name);
const auth = mcpServer.auth as { requireOAuthClientClaim?: boolean; issuer?: string } | undefined;

describe("Servidor MCP do Honorífico", () => {
  it("expõe apenas as seis ferramentas aprovadas", () => {
    expect(toolNames).toEqual([
      "buscar_jurisprudencia", "ver_decisao", "buscar_sumulas", "consultar_legislacao", "calcular_correcao", "calcular_prazo",
    ]);
  });

  it("não expõe o histórico da conta", () => {
    expect(toolNames.filter((name) => name.includes("historico"))).toEqual([]);
  });

  it("exige o clam de cliente OAuth no token", () => {
    expect(auth?.requireOAuthClientClaim).toBe(true);
  });

  it("valida o token contra o emissor direto da autenticação", () => {
    expect(auth?.issuer?.endsWith("/auth/v1")).toBe(true);
  });
});

describe("Cota mensal na busca de súmulas do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  const chamar = () => {
    const tool = mcpServer.tools.find((t) => t.name === "buscar_sumulas") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<{ isError?: boolean; content: { text: string }[] }>;
    };
    return tool.handler({ consulta: "dano moral", limite: 10 }, ctx);
  };

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
    rpc.mockResolvedValue({ data: [], error: null });
  });

  it("debita uma busca antes de pesquisar", async () => {
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
    const r = await chamar();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][0]).toBe("consumir-busca");
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(r.isError).toBeFalsy();
  });

  it("não pesquisa com a cota do mês esgotada", async () => {
    const context = new Response(JSON.stringify({ error: "Você usou suas 20 buscas deste mês" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const r = await chamar();
    expect(rpc).not.toHaveBeenCalled();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("20 buscas");
  });

  it("não pesquisa quando a conferência da cota falha", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const r = await chamar();
    expect(rpc).not.toHaveBeenCalled();
    expect(r.isError).toBe(true);
  });
});

describe("Busca de decisões do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  type Saida = {
    isError?: boolean;
    content: { text: string }[];
    structuredContent?: {
      total: number; relacionados: boolean; avisos: string[]; nota_conferencia: string;
      omitidos: { fora_do_filtro: number; sem_ementa: number }; itens: Record<string, unknown>[];
    };
  };
  const chamar = (args: Record<string, unknown> = {}) => {
    const tool = mcpServer.tools.find((t) => t.name === "buscar_jurisprudencia") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ consulta: "dano moral", limite: 10, apenas_com_ementa: true, ...args }, ctx);
  };
  const decisao = (extra: Record<string, unknown> = {}) => ({
    id: "1", tribunal: "TJSP", uf: "SP", source_url: "https://exemplo/1",
    ementa: "Apelação cível. Dano moral por negativação indevida. Recurso desprovido.", ...extra,
  });
  const andamento = (extra: Record<string, unknown> = {}) =>
    decisao({ id: "a", ementa: null, resumo_ia: "Processo com remessa ao CEJUSC.", ...extra });
  const ids = (r: Saida) => r.structuredContent?.itens.map((i) => i.id);

  beforeEach(() => {
    invoke.mockReset();
    invoke.mockImplementation(async () => ({ data: { itens: [], total: 0 }, error: null }));
    rpc.mockReset();
  });

  it("usa o mecanismo de busca do site e debita uma única vez", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [decisao()], sumulas: [] }, error: null });
    const r = await chamar();
    expect(invoke.mock.calls.map((c) => c[0])).toEqual(["search-jurisprudencia", "stj-publico"]);
    expect(invoke.mock.calls[0][0]).toBe("search-jurisprudencia");
    expect(rpc).not.toHaveBeenCalled();
    expect(r.structuredContent?.itens[0]).toMatchObject({ origem: "acervo do Honorífico", fonte: "https://exemplo/1" });
  });

  it("identifica o que veio do CNJ ao vivo", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [decisao({ live: true })] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.itens[0].origem).toBe("CNJ ao vivo");
  });

  it("diz de forma explícita quando nada foi encontrado", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [], sumulas: [] }, error: null });
    const r = await chamar();
    expect(r.isError).toBeFalsy();
    expect(r.structuredContent?.total).toBe(0);
    expect(r.structuredContent?.avisos[0]).toContain("Nenhuma decisão foi encontrada");
  });

  it("avisa quando os resultados são apenas relacionados", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [decisao()], related: true }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.relacionados).toBe(true);
    expect(r.structuredContent?.avisos[0]).toContain("relacionados");
  });

  it("tira o resultado de outro tribunal, venha ele de qualquer fonte", async () => {
    invoke.mockResolvedValueOnce({
      data: { results: [decisao(), decisao({ id: "2", tribunal: "TJRJ", uf: "RJ" }), decisao({ id: "3", tribunal: "TJRJ", live: true })] },
      error: null,
    });
    const r = await chamar({ tribunal: "tjsp" });
    expect(ids(r)).toEqual(["1"]);
    expect(r.structuredContent?.omitidos).toEqual({ fora_do_filtro: 2, sem_ementa: 0 });
    expect(invoke.mock.calls[0][1].body.filters.tribunal).toBe("TJSP");
  });

  it("marca como não confirmado, e põe depois, o resultado sem o dado do filtro", async () => {
    invoke.mockResolvedValueOnce({
      data: { results: [decisao({ id: "sem-data" }), decisao({ id: "2025", data_decisao: "2025-06-10" })] },
      error: null,
    });
    const r = await chamar({ data_de: "2025-01-01", data_ate: "2025-12-31" });
    expect(ids(r)).toEqual(["2025", "sem-data"]);
    expect(r.structuredContent?.itens.map((i) => i.filtro_confirmado)).toEqual([true, false]);
    expect(r.structuredContent?.avisos.join(" ")).toContain("filtro_confirmado");
  });

  it("confere o período, o órgão julgador, o tipo e o resultado em cada item", async () => {
    const base = { data_decisao: "2025-06-10", orgao_julgador: "3ª Câmara de Direito Privado", tipo_decisao: "Acórdão", resultado: "Não-Provimento" };
    invoke.mockResolvedValueOnce({
      data: {
        results: [
          decisao({ id: "ok", ...base }),
          decisao({ id: "antiga", ...base, data_decisao: "2023-02-01" }),
          decisao({ id: "outro-orgao", ...base, orgao_julgador: "1ª Vara Cível" }),
          decisao({ id: "sentenca", ...base, tipo_decisao: "Sentença" }),
          decisao({ id: "provido", ...base, resultado: "Provido" }),
          decisao({ id: "extinto", ...base, resultado: "Extinto" }),
        ],
      },
      error: null,
    });
    const r = await chamar({
      data_de: "2025-01-01", orgao_julgador: "camara de direito privado", tipo_decisao: "acordao", resultado: "nao_provido",
    });
    expect(ids(r)).toEqual(["ok"]);
    expect(r.structuredContent?.omitidos.fora_do_filtro).toBe(5);
  });

  it("reconhece a instância nas várias formas em que o acervo a grava", async () => {
    invoke.mockResolvedValueOnce({
      data: {
        results: [
          decisao({ id: "g2", instancia: "2ª Instância (G2)" }),
          decisao({ id: "segundo", instancia: "Segundo Grau" }),
          decisao({ id: "turma", instancia: "2ª Instância (Turma Recursal)" }),
          decisao({ id: "primeira", instancia: "1ª Instância" }),
        ],
      },
      error: null,
    });
    const r = await chamar({ instancia: "segunda" });
    expect(ids(r)).toEqual(["g2", "segundo"]);
    expect(invoke.mock.calls[0][1].body.filters.instancia).toBeNull();
  });

  it("por padrão deixa os andamentos de fora e conta quantos ficaram", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [andamento(), decisao()] }, error: null });
    const r = await chamar();
    expect(ids(r)).toEqual(["1"]);
    expect(r.structuredContent?.omitidos.sem_ementa).toBe(1);
  });

  it("quando pedido, traz os andamentos sempre depois das decisões com ementa", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [andamento(), decisao(), andamento({ id: "b" }), decisao({ id: "2" })] }, error: null });
    const r = await chamar({ apenas_com_ementa: false });
    expect(ids(r)).toEqual(["1", "2", "a", "b"]);
  });

  it("diz que só há andamentos em vez de devolver lista vazia sem explicação", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [andamento(), andamento({ id: "b" })] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.total).toBe(0);
    expect(r.structuredContent?.nota_conferencia).toContain("apenas registros de andamento");
    expect(r.structuredContent?.avisos[0]).toContain("apenas_com_ementa falso");
  });

  it("diz que nada atende aos filtros quando só há resultado fora deles", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [decisao({ tribunal: "TJRJ" })] }, error: null });
    const r = await chamar({ tribunal: "TJSP" });
    expect(r.structuredContent?.total).toBe(0);
    expect(r.structuredContent?.nota_conferencia).toContain("Nenhuma decisão atende aos filtros");
  });

  it("recusa período invertido sem gastar busca", async () => {
    const r = await chamar({ data_de: "2025-12-31", data_ate: "2025-01-01" });
    expect(r.isError).toBe(true);
    expect(invoke).not.toHaveBeenCalled();
  });

  it("respeita o limite pedido", async () => {
    invoke.mockResolvedValueOnce({ data: { results: [decisao(), decisao({ id: "2" }), decisao({ id: "3" })] }, error: null });
    const r = await chamar({ limite: 2 });
    expect(r.structuredContent?.total).toBe(2);
  });

  it("repassa o aviso de cota esgotada", async () => {
    const context = new Response(JSON.stringify({ error: "Você usou suas 20 buscas deste mês" }), { status: 429 });
    invoke.mockResolvedValueOnce({ data: null, error: { context } });
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("20 buscas");
  });

  it("não inventa resultado quando a busca falha", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.structuredContent).toBeUndefined();
  });
});

describe("Consulta à legislação do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  type Artigo = Record<string, unknown>;
  type Saida = {
    isError?: boolean;
    content: { text: string }[];
    structuredContent?: { total: number; avisos: string[]; nao_localizados: string[]; artigos: Artigo[] };
  };
  const chamar = (args: Record<string, unknown> = {}) => {
    const tool = mcpServer.tools.find((t) => t.name === "consultar_legislacao") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ consulta: "art. 300 do CPC", ...args }, ctx);
  };
  const artigo = (extra: Artigo = {}) => ({
    norma_codigo: "cpc", secao: "principal", numero: "300",
    texto: "Art. 300. A tutela de urgência será concedida quando houver elementos que evidenciem a probabilidade do direito.",
    fonte_url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm", status_vigencia: "nao_verificada", ...extra,
  });

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
  });

  it("consulta a legislação sem debitar busca da cota mensal", async () => {
    invoke.mockResolvedValue({ data: { artigos: [artigo()] }, error: null });
    await chamar();
    expect(invoke.mock.calls.map((c) => c[0])).toEqual(["consultar-legislacao"]);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("traz o texto da base com fonte oficial e link do Planalto", async () => {
    invoke.mockResolvedValue({ data: { artigos: [artigo()] }, error: null });
    const a = (await chamar()).structuredContent?.artigos[0];
    expect(a).toMatchObject({ norma: "Código de Processo Civil", artigo: "300", fonte: "Planalto", texto: artigo().texto, texto_parcial: false });
    expect(String(a?.link).startsWith("https://www.planalto.gov.br/")).toBe(true);
  });

  it("avisa que a vigência não foi confirmada e não afirma vigência", async () => {
    invoke.mockResolvedValue({ data: { artigos: [artigo()] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.artigos[0]).toMatchObject({ vigencia: null, vigencia_confirmada: false });
    expect(r.structuredContent?.avisos.join(" ")).toContain("Vigência não confirmada");
  });

  it("informa a vigência quando a base a registra", async () => {
    invoke.mockResolvedValue({ data: { artigos: [artigo({ status_vigencia: "vigente" })] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.artigos[0]).toMatchObject({ vigencia: "vigente", vigencia_confirmada: true });
    expect(r.structuredContent?.avisos.join(" ")).not.toContain("Vigência não confirmada");
  });

  it("diz quando nenhum artigo foi localizado, sem texto algum", async () => {
    invoke.mockResolvedValue({ data: { artigos: [] }, error: null });
    const r = await chamar({ consulta: "art. 9999 do CPC" });
    expect(r.isError).toBeFalsy();
    expect(r.structuredContent).toMatchObject({ total: 0, artigos: [], nao_localizados: ["art. 9999"] });
    expect(r.structuredContent?.avisos[0]).toContain("Nenhum artigo foi localizado");
  });

  it("aponta o artigo pedido que não veio junto com os localizados", async () => {
    invoke.mockResolvedValue({ data: { artigos: [artigo()] }, error: null });
    const r = await chamar({ consulta: "arts. 300 e art. 9999 do CPC" });
    expect(r.structuredContent?.nao_localizados).toEqual(["art. 9999"]);
    expect(r.structuredContent?.avisos[0]).toContain("art. 9999");
  });

  it("descarta item sem fonte oficial em vez de citar sem link", async () => {
    invoke.mockResolvedValue({ data: { artigos: [artigo({ fonte_url: "" })] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.total).toBe(0);
    expect(r.structuredContent?.nao_localizados).toEqual(["art. 300"]);
  });

  it("repassa a pausa da trava por hora", async () => {
    const context = new Response(JSON.stringify({ error: "Muitas solicitações na última hora" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("Muitas solicitações");
  });

  it("não devolve texto de lei quando a consulta falha", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.structuredContent).toBeUndefined();
  });
});

describe("Correção monetária do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  type Saida = { isError?: boolean; content: { text: string }[]; structuredContent?: Record<string, any> };
  const padrao = {
    valor: 25000, data_inicial: "2024-01-10", data_final: "2026-11-10", indice: "ipca", pro_rata: true,
    manter_indice_contratual: false, regime_juros: "legal_14905", tipo_juros: "simples",
    multa_incide_sobre_juros: false, incluir_memoria: false,
  };
  const chamar = (args: Record<string, unknown> = {}) => {
    const tool = mcpServer.tools.find((t) => t.name === "calcular_correcao") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ ...padrao, ...args }, ctx);
  };
  const resposta = (extra: Record<string, unknown> = {}) => ({
    valor_original: 25000, valor_corrigido: 28100.5, juros: 6686.45, multa: 0, honorarios: 0, total: 34786.95,
    fator_acumulado: 1.12402, memoria: [{ mes_ref: "2024-01-01" }, { mes_ref: "2024-02-01" }], meses_faltantes: [],
    fonte: "Banco Central do Brasil, Sistema Gerenciador de Séries Temporais (SGS)",
    ultima_sincronizacao: "2026-12-28T09:00:00Z", criterios: ["Tema 1.368 do STJ"], avisos: [], base_legal: ["Arts. 389 e 406 do Código Civil"],
    ...extra,
  });

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
  });

  it("usa o motor do site, sem debitar busca da cota mensal", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    await chamar();
    expect(invoke.mock.calls.map((c) => c[0])).toEqual(["calcular-atualizacao"]);
    expect(invoke.mock.calls[0][1].body).toMatchObject({ valor: 25000, data_inicial: "2024-01-10", data_final: "2026-11-10", indice: "ipca", regime_juros: "legal_14905" });
  });

  it("devolve o total do motor, sem recalcular, com fonte e data dos índices", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    const r = await chamar();
    expect(r.structuredContent?.total).toBe(34786.95);
    expect(r.structuredContent?.fonte).toContain("Banco Central");
    expect(r.structuredContent?.indices_sincronizados_em).toBe("2026-12-28T09:00:00Z");
    expect(r.structuredContent?.base_legal).toEqual(["Arts. 389 e 406 do Código Civil"]);
  });

  it("avisa os meses sem índice divulgado", async () => {
    invoke.mockResolvedValue({ data: resposta({ meses_faltantes: [{ mes_ref: "2026-11-01", indice: "ipca" }] }), error: null });
    const r = await chamar();
    expect(r.structuredContent?.meses_sem_indice).toEqual(["2026-11 (IPCA)"]);
    expect(r.structuredContent?.avisos[0]).toContain("considerados como 0%");
  });

  it("abre o mesmo cálculo no endereço da calculadora do site", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    const r = await chamar();
    expect(CAMINHO_CORRECAO).toBe(CORRECAO_BASE_PATH);
    const url = new URL(r.structuredContent?.link_calculo);
    expect(url.origin + url.pathname).toBe(`https://honorifico.com.br${CORRECAO_BASE_PATH}`);
    expect(url.searchParams.get("valor")).toBe("25000");
    expect(url.searchParams.get("pro_rata")).toBe("1");
  });

  it("só traz a memória mês a mês quando pedida", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    expect((await chamar()).structuredContent?.memoria).toEqual([]);
    expect((await chamar({ incluir_memoria: true })).structuredContent?.memoria).toHaveLength(2);
  });

  it("recusa data final que não é posterior à inicial, sem chamar o motor", async () => {
    const r = await chamar({ data_final: "2024-01-10" });
    expect(r.isError).toBe(true);
    expect(invoke).not.toHaveBeenCalled();
  });

  it("repassa a pausa da trava por hora", async () => {
    const context = new Response(JSON.stringify({ error: "Muitas solicitações na última hora" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("Muitas solicitações");
  });

  it("não devolve valor quando o cálculo falha ou vem sem total", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const falha = await chamar();
    expect(falha.isError).toBe(true);
    expect(falha.structuredContent).toBeUndefined();
    invoke.mockResolvedValue({ data: resposta({ total: undefined }), error: null });
    const semTotal = await chamar();
    expect(semTotal.isError).toBe(true);
    expect(semTotal.structuredContent).toBeUndefined();
  });
});

describe("Prazo processual do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  type Saida = { isError?: boolean; content: { text: string }[]; structuredContent?: Record<string, any> };
  const chamar = (args: Record<string, unknown> = {}) => {
    const tool = mcpServer.tools.find((t) => t.name === "calcular_prazo") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ data_referencia: "2026-03-02", tipo_data: "publicacao", dias: 15, materia: "civel", ...args }, ctx);
  };
  const resposta = (extra: Record<string, unknown> = {}) => ({
    data_referencia: "2026-03-02", tipo_data: "publicacao", data_publicacao: "2026-03-02", data_inicio_contagem: "2026-03-03",
    data_vencimento: "2026-03-23", dias_restantes: -281, materia: "civel", contagem: "uteis",
    dias_excluidos: [{ data: "2026-03-07", motivo: "Sábado" }],
    cobertura: { estadual: true, municipal: true, forense: true }, base_legal: ["CPC, art. 219"], ...extra,
  });

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
  });

  it("usa o motor do site e devolve o vencimento que ele calculou", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    const r = await chamar();
    expect(invoke.mock.calls.map((c) => c[0])).toEqual(["calcular-prazo"]);
    expect(invoke.mock.calls[0][1].body).toMatchObject({ data_referencia: "2026-03-02", dias: 15, materia: "civel", uf: null });
    expect(r.structuredContent?.data_vencimento).toBe("2026-03-23");
    expect(r.structuredContent?.dias_excluidos).toEqual([{ data: "2026-03-07", motivo: "Sábado" }]);
  });

  it("diz o que ficou fora da conta quando o local não é informado", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    const r = await chamar();
    expect(r.structuredContent?.avisos[0]).toContain("feriados estaduais, feriados municipais, suspensões forenses");
  });

  it("avisa quando não há calendário cadastrado para o tribunal informado", async () => {
    invoke.mockResolvedValue({ data: resposta({ cobertura: { estadual: true, municipal: true, forense: false } }), error: null });
    const r = await chamar({ uf: "SP", codigo_ibge: "3550308", tribunal: "TJSP" });
    expect(r.structuredContent?.avisos[0]).toContain("Sem calendário de suspensão forense cadastrado para TJSP");
  });

  it("nunca apresenta o prazo como certificação de tempestividade", async () => {
    invoke.mockResolvedValue({ data: resposta(), error: null });
    const r = await chamar({ uf: "SP", codigo_ibge: "3550308", tribunal: "TJSP" });
    expect(r.structuredContent?.avisos).toEqual([expect.stringContaining("Não certifica tempestividade")]);
  });

  it("não devolve data quando o cálculo falha ou vem sem vencimento", async () => {
    invoke.mockResolvedValue({ data: resposta({ data_vencimento: null }), error: null });
    const semData = await chamar();
    expect(semData.isError).toBe(true);
    expect(semData.structuredContent).toBeUndefined();
    const context = new Response(JSON.stringify({ error: "Prazo em dias inválido" }), { status: 400 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const invalido = await chamar();
    expect(invalido.isError).toBe(true);
    expect(invalido.content[0].text).toContain("Prazo em dias inválido");
  });
});

describe("Abrir decisão pelo assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  const ID = "11111111-1111-4111-8111-111111111111";
  type Saida = {
    isError?: boolean;
    content: { text: string }[];
    structuredContent?: { nota_conferencia: string; avisos: string[]; decisao: Record<string, any> };
  };
  const chamar = () => {
    const tool = mcpServer.tools.find((t) => t.name === "ver_decisao") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ id: ID }, ctx);
  };
  const EMENTA = "APELAÇÃO CÍVEL. NEGATIVAÇÃO INDEVIDA. DANO MORAL CONFIGURADO. RECURSO DESPROVIDO.";
  const INTEGRA = "Trata-se de recurso de apelação. ".repeat(20);
  const acordao = (extra: Record<string, unknown> = {}) => ({
    id: ID, tribunal: "TJSP", vara: "3ª Vara Cível", numero_processo: "1000000-00.2025.8.26.0100", ementa: EMENTA, full_text: INTEGRA,
    argumentos_principais: ["Inscrição sem dívida"], ramos_direito: ["Consumidor"], resumo_ia: "Resumo", source: "scraping_esaj",
    source_url: "https://esaj.tjsp.jus.br/x", ...extra,
  });
  const andamento = {
    id: ID, tribunal: "TJAL", numero_processo: "0707940-90.2025.8.02.0058", ementa: null, source: "datajud_fallback", source_url: null,
    resumo_ia: "Processo com remessa ao CEJUSC.",
    full_text: "Processo: 07079409020258020058\nTribunal: TJAL\nGrau: G1\nMovimento (2025-06-27T09:56:51.000Z): Documento\nMovimento (2025-07-04T11:09:22.000Z): Remessa",
  };

  beforeEach(() => maybeSingle.mockReset());

  it("devolve ementa, texto integral, argumentos, origem e fonte de uma decisão", async () => {
    maybeSingle.mockResolvedValue({ data: acordao(), error: null });
    const d = (await chamar()).structuredContent?.decisao;
    expect(d).toMatchObject({
      tipo_registro: "decisão com fundamentação", tem_fundamentacao: true, ementa: EMENTA, texto_integral: INTEGRA.trim(),
      andamentos: null, vara: "3ª Vara Cível", argumentos_principais: ["Inscrição sem dívida"], ramos_direito: ["Consumidor"],
      origem: "portal e-SAJ do tribunal", fonte: "https://esaj.tjsp.jus.br/x",
    });
    expect(d?.link_honorifico).toContain(`https://honorifico.com.br/decisao/${ID}`);
  });

  it("não apresenta lista de andamentos do DataJud como decisão", async () => {
    maybeSingle.mockResolvedValue({ data: andamento, error: null });
    const r = await chamar();
    expect(r.structuredContent?.decisao).toMatchObject({
      tipo_registro: "registro de andamento", tem_fundamentacao: false, ementa: null, texto_integral: null, origem: "DataJud (CNJ)",
    });
    expect(r.structuredContent?.decisao.andamentos).toContain("Movimento (2025-06-27");
    expect(r.structuredContent?.avisos[0]).toContain("Não o cite como precedente");
    expect(r.structuredContent?.nota_conferencia).toContain("Não serve como precedente");
  });

  it("avisa que resumo e argumentos são automáticos e quando falta a fonte", async () => {
    maybeSingle.mockResolvedValue({ data: acordao({ source_url: null }), error: null });
    const r = await chamar();
    const avisos = r.structuredContent?.avisos.join(" ");
    expect(avisos).toContain("gerados por IA");
    expect(avisos).toContain("não tem link da fonte oficial");
    expect(r.structuredContent?.nota_conferencia).toContain("sem link da fonte oficial");
  });

  it("corta texto muito longo e diz que cortou", async () => {
    maybeSingle.mockResolvedValue({ data: acordao({ full_text: "a".repeat(LIMITE_TEXTO + 10) }), error: null });
    const r = await chamar();
    expect(r.structuredContent?.decisao.texto_integral).toHaveLength(LIMITE_TEXTO);
    expect(r.structuredContent?.decisao.texto_parcial).toBe(true);
    expect(r.structuredContent?.avisos.join(" ")).toContain("cortado por tamanho");
  });

  it("não chama de íntegra um texto igual à ementa", async () => {
    maybeSingle.mockResolvedValue({ data: acordao({ ementa: INTEGRA, full_text: INTEGRA }), error: null });
    const d = (await chamar()).structuredContent?.decisao;
    expect(d).toMatchObject({ tem_fundamentacao: true, texto_integral: null });
  });

  it("não descreve decisão inexistente nem em caso de falha", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    const ausente = await chamar();
    expect(ausente.isError).toBe(true);
    expect(ausente.structuredContent).toBeUndefined();
    maybeSingle.mockResolvedValue({ data: null, error: { message: "column secreta" } });
    const falha = await chamar();
    expect(falha.isError).toBe(true);
    expect(falha.content[0].text).not.toContain("secreta");
  });
});

describe("Nota de conferência nas respostas do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  type Saida = { isError?: boolean; content: { text: string }[]; structuredContent?: Record<string, any> };
  const chamar = (nome: string, args: Record<string, unknown>) => {
    const tool = mcpServer.tools.find((t) => t.name === nome) as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler(args, ctx);
  };
  const abre = (r: Saida) => r.content[0].text.startsWith(`${ROTULO_NOTA} ${r.structuredContent?.nota_conferencia}`);

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
  });

  it("legislação: a vigência não confirmada abre a resposta e acompanha o artigo", async () => {
    invoke.mockResolvedValue({
      data: { artigos: [{ norma_codigo: "cc", secao: "principal", numero: "186", texto: "Art. 186. Aquele que, por ação ou omissão voluntária, violar direito.", fonte_url: "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm", status_vigencia: "nao_verificada" }] },
      error: null,
    });
    const r = await chamar("consultar_legislacao", { consulta: "art. 186 do Código Civil" });
    expect(abre(r)).toBe(true);
    expect(r.structuredContent?.nota_conferencia).toContain("não confirmou a vigência");
    expect(r.structuredContent?.artigos[0].nota).toContain("Vigência não confirmada");
  });

  it("legislação: diz que nada foi conferido quando o artigo não está na base", async () => {
    invoke.mockResolvedValue({ data: { artigos: [] }, error: null });
    const r = await chamar("consultar_legislacao", { consulta: "art. 9999 do CPC" });
    expect(r.structuredContent?.nota_conferencia).toContain("não localizado");
  });

  it("prazo: a nota diz que não certifica tempestividade e o que ficou fora", async () => {
    invoke.mockResolvedValue({
      data: { data_inicio_contagem: "2026-03-03", data_vencimento: "2026-03-23", dias_excluidos: [], cobertura: {}, base_legal: [] },
      error: null,
    });
    const r = await chamar("calcular_prazo", { data_referencia: "2026-03-02", tipo_data: "publicacao", dias: 15, materia: "civel" });
    expect(abre(r)).toBe(true);
    expect(r.structuredContent?.nota_conferencia).toContain("não certifica tempestividade");
    expect(r.structuredContent?.nota_conferencia).toContain("feriados estaduais");
  });

  it("correção: a nota traz a data dos índices e os meses sem índice", async () => {
    invoke.mockResolvedValue({
      data: { valor_original: 25000, valor_corrigido: 28100.5, total: 34786.95, ultima_sincronizacao: "2026-12-28T09:00:00Z", meses_faltantes: [{ mes_ref: "2026-11-01", indice: "ipca" }] },
      error: null,
    });
    const r = await chamar("calcular_correcao", {
      valor: 25000, data_inicial: "2024-01-10", data_final: "2026-11-10", indice: "ipca", pro_rata: true, manter_indice_contratual: false,
      regime_juros: "legal_14905", tipo_juros: "simples", multa_incide_sobre_juros: false, incluir_memoria: false,
    });
    expect(abre(r)).toBe(true);
    expect(r.structuredContent?.nota_conferencia).toContain("sincronizados em 28/12/2026");
    expect(r.structuredContent?.nota_conferencia).toContain("2026-11 (IPCA)");
  });

  it("busca: item sem ementa não é oferecido como precedente", async () => {
    invoke.mockResolvedValue({
      data: { results: [{ id: "1", tribunal: "TJAL", ementa: null, resumo_ia: "Processo com remessa ao CEJUSC." }] },
      error: null,
    });
    const r = await chamar("buscar_jurisprudencia", { consulta: "dano moral", limite: 10, apenas_com_ementa: false });
    expect(abre(r)).toBe(true);
    expect(r.structuredContent?.itens[0]).toMatchObject({ tem_ementa: false, ementa: null, resumo_automatico: "Processo com remessa ao CEJUSC." });
    expect(r.structuredContent?.nota_conferencia).toContain("não servem como precedente");
    expect(r.structuredContent?.avisos.join(" ")).toContain("tem_ementa falso");
  });

  it("busca e súmulas: nada encontrado é dito na nota", async () => {
    invoke.mockResolvedValue({ data: { results: [] }, error: null });
    const busca = await chamar("buscar_jurisprudencia", { consulta: "tema inexistente", limite: 10, apenas_com_ementa: true });
    expect(busca.structuredContent?.nota_conferencia).toContain("Não há precedente a citar");
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
    rpc.mockResolvedValue({ data: [], error: null });
    const sumulas = await chamar("buscar_sumulas", { consulta: "tema inexistente", limite: 10 });
    expect(sumulas.structuredContent?.nota_conferencia).toContain("Nenhuma súmula foi encontrada");
  });
});
