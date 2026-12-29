import { beforeEach, describe, expect, it, vi } from "vitest";

const { invoke, rpc } = vi.hoisted(() => ({ invoke: vi.fn(), rpc: vi.fn() }));
vi.mock("@/lib/mcp/supabase", () => ({
  supabaseForUser: () => ({ functions: { invoke }, rpc }),
}));

import mcpServer from "@/lib/mcp/index";
import { CAMINHO_CORRECAO } from "@/lib/mcp/tools/calcular-correcao";
import { CORRECAO_BASE_PATH } from "@/seo/correcaoIndices";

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
    structuredContent?: { total: number; relacionados: boolean; avisos: string[]; itens: Record<string, unknown>[] };
  };
  const chamar = (args: Record<string, unknown> = {}) => {
    const tool = mcpServer.tools.find((t) => t.name === "buscar_jurisprudencia") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ consulta: "dano moral", limite: 10, ...args }, ctx);
  };
  const decisao = (extra: Record<string, unknown> = {}) => ({
    id: "1", tribunal: "TJSP", uf: "SP", ementa: "Ementa", source_url: "https://exemplo/1", ...extra,
  });

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
  });

  it("usa o mecanismo de busca do site e debita uma única vez", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao()], sumulas: [] }, error: null });
    const r = await chamar();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][0]).toBe("search-jurisprudencia");
    expect(rpc).not.toHaveBeenCalled();
    expect(r.structuredContent?.itens[0]).toMatchObject({ origem: "acervo do Honorífico", fonte: "https://exemplo/1" });
  });

  it("identifica o que veio do CNJ ao vivo", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao({ live: true })] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.itens[0].origem).toBe("CNJ ao vivo");
  });

  it("diz de forma explícita quando nada foi encontrado", async () => {
    invoke.mockResolvedValue({ data: { results: [], sumulas: [] }, error: null });
    const r = await chamar();
    expect(r.isError).toBeFalsy();
    expect(r.structuredContent?.total).toBe(0);
    expect(r.structuredContent?.avisos[0]).toContain("Nenhuma decisão foi encontrada");
  });

  it("avisa quando os resultados são apenas relacionados", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao()], related: true }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.relacionados).toBe(true);
    expect(r.structuredContent?.avisos[0]).toContain("relacionados");
  });

  it("marca o resultado cujo filtro não foi confirmado", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao(), decisao({ id: "2", tribunal: "TJRJ", uf: "RJ" })] }, error: null });
    const r = await chamar({ tribunal: "tjsp" });
    expect(r.structuredContent?.itens.map((i) => i.filtro_confirmado)).toEqual([true, false]);
    expect(r.structuredContent?.avisos.join(" ")).toContain("filtro_confirmado");
  });

  it("respeita o limite pedido", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao(), decisao({ id: "2" }), decisao({ id: "3" })] }, error: null });
    const r = await chamar({ limite: 2 });
    expect(r.structuredContent?.total).toBe(2);
  });

  it("repassa o aviso de cota esgotada", async () => {
    const context = new Response(JSON.stringify({ error: "Você usou suas 20 buscas deste mês" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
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
