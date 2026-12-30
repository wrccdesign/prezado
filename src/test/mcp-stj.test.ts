import { beforeEach, describe, expect, it, vi } from "vitest";
const { invoke, maybeSingle } = vi.hoisted(() => ({ invoke: vi.fn(), maybeSingle: vi.fn() }));
vi.mock("@/lib/mcp/supabase", () => ({ supabaseForUser: () => ({
  functions: { invoke }, from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
}) }));
import busca from "@/lib/mcp/tools/buscar-jurisprudencia";
import ver from "@/lib/mcp/tools/ver-decisao";
import { orgaosCompativeis } from "../../supabase/functions/stj-publico/filtros";

const ctx = { isAuthenticated: () => true };
const id = "4b3e0e65-8da7-4575-b25f-2ad88179bcf0";
const ementa = "  RECURSO ESPECIAL.\n" + "TEXTO LITERAL. ".repeat(200) + "\n ";
const acordao = { id, ementa, nome_orgao_julgador: "SEGUNDA SEÇÃO", ministro_relator: "RELATOR",
  numero_registro: "202501957354", numero_processo: "2216293", data_decisao: "2026-11-18",
  fonte_url: "https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-segunda-secao" };
const chamar = (extra = {}) => busca.handler({ consulta: "recurso especial", limite: 10, apenas_com_ementa: true, ...extra } as any, ctx as any) as Promise<any>;
const abrir = (extra = {}) => ver.handler({ id, ...extra } as any, ctx as any) as Promise<any>;

beforeEach(() => {
  invoke.mockReset(); maybeSingle.mockReset(); maybeSingle.mockResolvedValue({ data: null, error: null });
  invoke.mockImplementation(async (nome, { body }) => nome === "search-jurisprudencia"
    ? { data: { results: [], sumulas: [] }, error: null }
    : { data: body.id ? { acordao } : { itens: [acordao], total: 1 }, error: null });
});
describe("STJ na busca do MCP", () => {
  it("preserva a ementa inteira, espaços e quebras, fonte e selo", async () => {
    const r = await chamar(); const a = r.structuredContent.itens[0];
    expect(a.ementa).toBe(ementa);
    expect(a).toMatchObject({ acervo: "stj", fonte: acordao.fonte_url, selo: "Fonte: STJ – Dados Abertos (CC-BY)", tribunal: "STJ", instancia: "superior" });
    expect(a.link_honorifico).toContain(`/jurisprudencia/stj/${id}`);
    expect(invoke.mock.calls.map(c => c[0])).toEqual(["search-jurisprudencia", "stj-publico"]);
  });
  it.each([{ tribunal: "TJSP" }, { uf: "SP" }, { instancia: "primeira" }, { instancia: "segunda" }, { instancia: "juizado" }, { tipo_decisao: "sentença" }])("não consulta STJ com filtro incompatível %j", async f => {
    expect((await chamar(f)).structuredContent.itens).toEqual([]);
    expect(invoke.mock.calls.map(c => c[0])).toEqual(["search-jurisprudencia"]);
  });
  it("reconfere período e órgão e repassa filtros antes da paginação", async () => {
    const r = await chamar({ tribunal: "STJ", instancia: "superior", tipo_decisao: "acordao", orgao_julgador: "segunda secao", data_de: "2026-11-01", data_ate: "2026-11-30" });
    expect(r.structuredContent.itens[0].filtro_confirmado).toBe(true);
    expect(invoke.mock.calls[1][1].body).toMatchObject({ orgao_julgador: "segunda secao", data_de: "2026-11-01", data_ate: "2026-11-30" });
    expect((await chamar({ data_ate: "2025-01-01" })).structuredContent.itens).toEqual([]);
    expect((await chamar({ orgao_julgador: "primeira turma" })).structuredContent.itens).toEqual([]);
    expect(orgaosCompativeis(["SEGUNDA SEÇÃO", "PRIMEIRA TURMA"], "segunda secao")).toEqual(["SEGUNDA SEÇÃO"]);
  });
  it("encaminha termo acentuado junto com órgão e período sem reescrever a consulta", async () => {
    await chamar({ consulta: "honorários", orgao_julgador: "quarta turma", data_de: "2026-11-01", data_ate: "2026-11-30" });
    expect(invoke.mock.calls[1][1].body).toMatchObject({
      consulta: "honorários", orgao_julgador: "quarta turma", data_de: "2026-11-01", data_ate: "2026-11-30",
    });
  });
  it("não inventa resultado a partir da ementa e marca filtro não confirmado", async () => {
    const a = (await chamar({ resultado: "provido" })).structuredContent.itens[0];
    expect(a.resultado).toBeNull(); expect(a.filtro_confirmado).toBe(false);
  });
  it("não consulta STJ se a cota mensal ou pausa impedir a busca", async () => {
    invoke.mockResolvedValue({ error: { context: new Response(JSON.stringify({ error: "Cota mensal esgotada" }), { status: 429 }) } });
    expect((await chamar()).isError).toBe(true); expect(invoke).toHaveBeenCalledTimes(1);
  });
  it("avisa indisponibilidade da fonte sem concluir ausência de acórdãos", async () => {
    invoke.mockImplementation(async nome => nome === "search-jurisprudencia" ? { data: { results: [] } } : { error: new Error("rede") });
    const r = await chamar();
    expect(r.structuredContent.nota_conferencia).toContain("incompleta");
    expect(r.structuredContent.avisos.join(" ")).toContain("não conclua");
  });
  it("não marca STJ exato como relacionado por causa da outra fonte", async () => {
    invoke.mockImplementation(async nome => nome === "search-jurisprudencia"
      ? { data: { results: [{ id: "outro", tribunal: "TJSP", ementa: "Recurso cível. Julgamento de recurso em matéria de responsabilidade civil.", related: true }], related: true } }
      : { data: { itens: [acordao], total: 1 } });
    const r = await chamar(); expect(r.structuredContent.relacionados).toBe(false);
    expect(r.structuredContent.itens[0].relacionado).toBe(false);
    expect(r.structuredContent.itens[1].relacionado).toBe(true);
  });
});
describe("Abrir STJ no MCP", () => {
  it("abre pelo acervo retornado e mantém ementa literal sem inventar inteiro teor", async () => {
    const r = await abrir({ acervo: "stj" });
    expect(maybeSingle).not.toHaveBeenCalled();
    expect(r.structuredContent.decisao.ementa).toBe(ementa);
    expect(r.structuredContent.decisao.texto_integral).toBeNull();
    expect(r.structuredContent.decisao.fonte).toBe(acordao.fonte_url);
  });
  it("mantém compatibilidade quando o assistente informa apenas id", async () => {
    expect((await abrir()).structuredContent.decisao.acervo).toBe("stj");
    expect(maybeSingle).toHaveBeenCalledTimes(1);
  });
  it("não retorna acórdão retido nem transforma falha em decisão", async () => {
    invoke.mockResolvedValue({ error: { context: new Response("{}", { status: 404 }) } });
    const r = await abrir({ acervo: "stj" }); expect(r.isError).toBe(true); expect(r.structuredContent).toBeUndefined();
  });
});
