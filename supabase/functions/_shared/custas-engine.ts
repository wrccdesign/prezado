import { TJSP_CONFIG, type ConfigCustas } from "./custas-config.ts";
/**
 * Motor puro de cálculo de custas processuais.
 *
 * Não depende de runtime (Deno/Node/browser): recebe as regras e as unidades
 * fiscais já carregadas do banco e devolve o valor devido com memória de
 * cálculo. É o mesmo código usado pela edge function `calcular-custas` e pelos
 * testes automatizados.
 *
 * Genérico por tribunal: nada de TJSP está codificado aqui — alíquotas, pisos,
 * tetos, guias e URLs vêm de `custas_regras`.
 */

export interface FaixaCustas {
  regra_id: string;
  ordem: number;
  limite_inferior: number;
  limite_superior: number | null;
  unidade_limite: string;
  valor_qtd: number;
  aliquota_excedente: number | null;
}

export interface RegraCustas {
  id?: string;
  componente?: string;
  componente_rotulo?: string;
  modelo?: "percentual" | "fixo" | "faixas";
  base_componentes?: string[];
  ordem?: number;
  tribunal: string;
  uf: string;
  tipo_ato: string;
  base_calculo: "valor_causa" | "valor_condenacao" | "valor_credito" | "fixo" | "componentes";
  aliquota: number | null;
  valor_fixo_qtd: number | null;
  unidade_fiscal: string;
  piso_qtd: number | null;
  teto_qtd: number | null;
  tipo_guia: string;
  codigo_receita: string | null;
  url_emissao: string | null;
  vigencia_inicio: string;
  vigencia_fim: string | null;
  fonte_normativa: string | null;
  observacoes: string | null;
}

export interface UnidadeFiscal {
  codigo: string;
  ano: number;
  valor: number;
  fonte_normativa: string | null;
  vigencia_inicio: string;
}

export interface CustasInput {
  tribunal: string;
  tipo_ato: string;
  valor_base: number;
  /** Data do ato processual (YYYY-MM-DD) — define a regra aplicável. */
  data_ato: string;
  /** Data prevista para o recolhimento (YYYY-MM-DD). Padrão: a data do ato. */
  data_recolhimento?: string;
  qtd_autores?: number;
  justica_gratuita?: boolean;
  parte_isenta?: boolean;
  natureza_isenta?: boolean;
  motivo_isencao?: string;
}

export interface LinhaMemoria {
  rotulo: string;
  detalhe: string;
  valor: number | null;
}

export interface ComponenteCustas {
  componente: string;
  rotulo: string;
  valor: number;
  base_legal: string[];
  tipo_guia: string;
  codigo_receita: string | null;
  memoria: LinhaMemoria[];
  url_emissao: string | null;
  isento: boolean;
}

export interface CustasResultado {
  componentes?: ComponenteCustas[];
  tribunal: string;
  tipo_ato: string;
  valor_base: number;
  valor_devido: number;
  isento: boolean;
  motivo_isencao: string | null;
  regra_aplicada: {
    base_calculo: string;
    aliquota: number | null;
    valor_fixo_qtd: number | null;
    vigencia_inicio: string;
    vigencia_fim: string | null;
    fonte_normativa: string | null;
    observacoes: string | null;
  };
  unidade_fiscal: {
    codigo: string;
    ano: number;
    valor: number;
    vigencia_inicio: string;
    fonte_normativa: string | null;
    referencia: string;
  };
  valor_bruto: number;
  piso_reais: number | null;
  teto_reais: number | null;
  piso_aplicado: boolean;
  teto_aplicado: boolean;
  acrescimo_litisconsorcio: number;
  qtd_autores: number;
  memoria: LinhaMemoria[];
  tipo_guia: string;
  codigo_receita: string | null;
  url_emissao: string | null;
  fonte_normativa: string | null;
  base_legal: string[];
  aviso_outras_guias: string[];
  aviso_emissao: string;
}

export class CustasError extends Error {}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseData(s: string, campo = "data"): Date {
  if (!DATE_RE.test(s || "")) throw new CustasError(`Informe uma ${campo} válida (AAAA-MM-DD).`);
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (isNaN(dt.getTime()) || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) throw new CustasError(`Informe uma ${campo} válida (AAAA-MM-DD).`);
  return dt;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Primeiro dia do mês de uma data ISO. */
export function primeiroDiaDoMes(dataISO: string): string {
  const d = parseData(dataISO);
  return iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)));
}

/** Regra vigente na data do ato — não a mais recente. */
export function selecionarRegra(
  regras: RegraCustas[],
  tribunal: string,
  tipoAto: string,
  dataAto: string,
): RegraCustas {
  const alvo = parseData(dataAto, "data do ato");
  const candidatas = regras.filter(
    (r) =>
      r.tribunal === tribunal &&
      r.tipo_ato === tipoAto &&
      parseData(r.vigencia_inicio) <= alvo &&
      (!r.vigencia_fim || parseData(r.vigencia_fim) >= alvo),
  );
  if (candidatas.length === 0) {
    throw new CustasError(
      `Não há regra de custas cadastrada para ${tipoAto} no ${tribunal} na data ${dataAto}.`,
    );
  }
  candidatas.sort((a, b) => (a.vigencia_inicio < b.vigencia_inicio ? 1 : -1));
  return candidatas[0];
}

/**
 * Unidade fiscal vigente no PRIMEIRO DIA DO MÊS do recolhimento — regra
 * expressa do TJSP. Não é a do ajuizamento nem a do ano corrente.
 */
export function selecionarUnidadeFiscal(
  unidades: UnidadeFiscal[],
  codigo: string,
  dataRecolhimento: string,
): { unidade: UnidadeFiscal; referencia: string } {
  const referencia = primeiroDiaDoMes(dataRecolhimento);
  const alvo = parseData(referencia);
  const candidatas = unidades
    .filter((u) => u.codigo === codigo && parseData(u.vigencia_inicio) <= alvo)
    .sort((a, b) => (a.vigencia_inicio < b.vigencia_inicio ? 1 : -1));
  if (candidatas.length === 0) {
    throw new CustasError(
      `Valor da ${codigo} não cadastrado para a competência ${referencia} (exercício de ${
        referencia.slice(0, 4)
      }). Cadastre a ${codigo} desse exercício na tabela de unidades fiscais para calcular atos dessa data.`,
    );
  }

  return { unidade: candidatas[0], referencia };
}

export const RODAPE_LEGAL =
  "O Honorífico calcula e fundamenta o valor. A emissão e o pagamento da guia são feitos exclusivamente no portal oficial do tribunal, e o valor deve ser conferido no ato da emissão.";

function calcularComponente(
  input: CustasInput,
  regras: RegraCustas[],
  unidades: UnidadeFiscal[],
  config: ConfigCustas,
  faixas: FaixaCustas[],
): CustasResultado {
  const tribunal = (input.tribunal || "").trim().toUpperCase();
  const tipoAto = (input.tipo_ato || "").trim();
  if (!tribunal) throw new CustasError("Informe o tribunal.");
  if (!tipoAto) throw new CustasError("Informe o tipo de ato.");

  const dataAto = input.data_ato;
  parseData(dataAto, "data do ato");
  const dataRecolhimento = input.data_recolhimento || dataAto;
  parseData(dataRecolhimento, "data de recolhimento");

  const regra = selecionarRegra(regras, tribunal, tipoAto, dataAto);
  const referenciaFiscal = config.criterio_unidade_fiscal === "exercicio_ato"
    ? `${dataAto.slice(0, 4)}-01-01` : config.criterio_unidade_fiscal === "data_ato" ? dataAto : dataRecolhimento;
  const { unidade, referencia } = regra.unidade_fiscal === "BRL"
    ? { unidade: { codigo: "BRL", ano: Number(dataAto.slice(0, 4)), valor: 1, vigencia_inicio: regra.vigencia_inicio, fonte_normativa: null }, referencia: referenciaFiscal }
    : selecionarUnidadePorCriterio(unidades, regra.unidade_fiscal, referenciaFiscal, config.criterio_unidade_fiscal);

  const uf = unidade.valor;
  const qtdAutores = Math.max(1, Math.floor(input.qtd_autores || 1));

  const valorBase = Number(input.valor_base || 0);
  if (regra.base_calculo !== "fixo" && (!isFinite(valorBase) || (regra.base_calculo === "componentes" ? valorBase < 0 : valorBase <= 0))) {
    throw new CustasError("Informe um valor base maior que zero.");
  }

  const memoria: LinhaMemoria[] = [];
  const baseLegal: string[] = [];
  if (regra.fonte_normativa) baseLegal.push(regra.fonte_normativa);

  memoria.push({
    rotulo: "Regra aplicada",
    detalhe:
      `${descreverRegra(regra)}, vigência a partir de ${formatarData(regra.vigencia_inicio)}` +
      (regra.vigencia_fim ? ` até ${formatarData(regra.vigencia_fim)}` : "") +
      `. Selecionada pela data do ato (${formatarData(dataAto)}).`,
    valor: null,
  });

  if (unidade.codigo !== "BRL") memoria.push({
    rotulo: `${unidade.codigo} aplicada`,
    detalhe:
      config.criterio_unidade_fiscal === "primeiro_dia_mes_recolhimento" ? `${unidade.codigo} ${unidade.ano} = ${moeda(uf)}, valor vigente no primeiro dia do mês do recolhimento (${formatarData(referencia)}).` : `${unidade.codigo} ${unidade.ano} = ${moeda(uf)}, referência ${formatarData(referencia)} (${config.criterio_unidade_fiscal}).`,
    valor: uf,
  });

  // Isenções
  const isencao = config.isencoes.find((i) => input[i.flag] === true && (!i.componentes || i.componentes.includes(regra.componente ?? "taxa_judiciaria")));
  if (isencao) {
    const motivo = input.motivo_isencao ? `${isencao.texto} Motivo informado: ${input.motivo_isencao}` : isencao.texto;
    memoria.push({ rotulo: "Isenção", detalhe: motivo, valor: null });
    memoria.push({ rotulo: "Valor devido", detalhe: "Isento de recolhimento.", valor: 0 });
    if (config.avisos.base_legal_isencao) baseLegal.push(config.avisos.base_legal_isencao);
    return montar(input, tribunal, tipoAto, regra, unidade, referencia, config, {
      valorBase: regra.base_calculo === "fixo" ? 0 : valorBase,
      valorBruto: 0,
      pisoReais: null,
      tetoReais: null,
      pisoAplicado: false,
      tetoAplicado: false,
      acrescimo: 0,
      qtdAutores,
      valorDevido: 0,
      isento: true,
      motivoIsencao: motivo,
      memoria,
      baseLegal,
    });
  }

  // Cálculo bruto
  let valorBruto: number;
  if (regra.modelo === "faixas") {
    const faixa = selecionarFaixa(faixas.filter(f => f.regra_id === regra.id), valorBase, unidades, referenciaFiscal, config);
    valorBruto = r2(Number(faixa.valor_qtd) * uf + ((valorBase - faixa.inferiorReais) * Number(faixa.aliquota_excedente ?? 0)) / 100);
    memoria.push({ rotulo: "Faixa aplicada", detalhe: `Base ${moeda(valorBase)}, de ${moeda(faixa.inferiorReais)} até ${faixa.superiorReais === null ? "sem limite superior" : moeda(faixa.superiorReais)}. Valor fixo da faixa e percentual somente sobre o excedente.`, valor: valorBruto });
  } else if (regra.base_calculo === "fixo" || regra.modelo === "fixo") {
    const qtd = Number(regra.valor_fixo_qtd || 0);
    valorBruto = r2(qtd * uf);
    memoria.push({
      rotulo: "Valor fixo",
      detalhe: unidade.codigo === "BRL" ? moeda(qtd) : `${formatarQtd(qtd)} ${unidade.codigo} × ${moeda(uf)}`,
      valor: valorBruto,
    });
  } else {
    const aliquota = Number(regra.aliquota || 0);
    valorBruto = r2((valorBase * aliquota) / 100);
    memoria.push({
      rotulo: "Base de cálculo",
      detalhe: `${rotuloBase(regra.base_calculo)}: ${moeda(valorBase)}`,
      valor: valorBase,
    });
    memoria.push({
      rotulo: "Alíquota aplicada",
      detalhe: `${formatarQtd(aliquota)}% sobre a base`,
      valor: valorBruto,
    });
  }

  // Piso e teto
  const pisoReais = regra.piso_qtd != null ? r2(Number(regra.piso_qtd) * uf) : null;
  const tetoReais = regra.teto_qtd != null ? r2(Number(regra.teto_qtd) * uf) : null;
  let valorDevido = valorBruto;
  let pisoAplicado = false;
  let tetoAplicado = false;

  if (pisoReais != null) {
    memoria.push({
      rotulo: "Piso legal",
      detalhe: unidade.codigo === "BRL" ? moeda(pisoReais) : `${formatarQtd(Number(regra.piso_qtd))} ${unidade.codigo} = ${moeda(pisoReais)}`,
      valor: pisoReais,
    });
    if (valorDevido < pisoReais) {
      valorDevido = pisoReais;
      pisoAplicado = true;
      memoria.push({
        rotulo: "Piso aplicado",
        detalhe: `O resultado do percentual (${moeda(valorBruto)}) é inferior ao piso legal. Prevalece o piso de ${moeda(pisoReais)}.`,
        valor: pisoReais,
      });
    }
  }

  if (tetoReais != null) {
    memoria.push({
      rotulo: "Teto legal",
      detalhe: unidade.codigo === "BRL" ? moeda(tetoReais) : `${formatarQtd(Number(regra.teto_qtd))} ${unidade.codigo} = ${moeda(tetoReais)}`,
      valor: tetoReais,
    });
    if (valorDevido > tetoReais) {
      valorDevido = tetoReais;
      tetoAplicado = true;
      memoria.push({
        rotulo: "Teto aplicado",
        detalhe: `O resultado do percentual (${moeda(valorBruto)}) excede o teto legal. Prevalece o teto de ${moeda(tetoReais)}.`,
        valor: tetoReais,
      });
    }
  }

  // Litisconsórcio ativo voluntário: +10 unidades por grupo de 10 autores
  // (ou fração) que exceder o primeiro grupo.
  //
  // NOTA (pendência de conferência): a leitura literal da norma ("10 UFESPs para
  // cada grupo de 10 autores, ou fração que a exceder") admite entendimento de que
  // 15 autores gerariam DUAS parcelas (Math.ceil(qtd / 10)), e não uma. Mantemos a
  // fórmula conservadora (`Math.ceil(qtd / 10) - 1`, isto é, o primeiro grupo já
  // coberto pela taxa) porque não foi possível confirmar o comportamento no Portal
  // de Custas do TJSP: o simulador exige autenticação e não expõe cálculo público.
  // Só alterar após conferência no portal, registrando a fonte em
  // `custas_regras.observacoes`.
  let acrescimo = 0;
  const litis = config.litisconsorcio;
  if (litis && qtdAutores > litis.grupo_autores && (!litis.componentes || litis.componentes.includes(regra.componente ?? "taxa_judiciaria"))) {
    const gruposExcedentes = Math.ceil(qtdAutores / litis.grupo_autores) - (litis.primeiro_grupo_coberto ? 1 : 0);
    acrescimo = r2(gruposExcedentes * litis.acrescimo_qtd * uf);
    memoria.push({

      rotulo: "Litisconsórcio ativo voluntário",
      detalhe: `${qtdAutores} autores: ${gruposExcedentes} grupo(s) de ${litis.grupo_autores} (ou fração) excedente(s) × ${litis.acrescimo_qtd} ${unidade.codigo} = ${moeda(acrescimo)}`,
      valor: acrescimo,
    });
    valorDevido = r2(valorDevido + acrescimo);
  }

  memoria.push({
    rotulo: "Valor devido",
    detalhe: `Taxa judiciária a recolher em guia ${regra.tipo_guia}${regra.codigo_receita ? ` (código de receita ${regra.codigo_receita})` : ""}.`,
    valor: valorDevido,
  });

  return montar(input, tribunal, tipoAto, regra, unidade, referencia, config, {
    valorBase: regra.base_calculo === "fixo" ? 0 : valorBase,
    valorBruto,
    pisoReais,
    tetoReais,
    pisoAplicado,
    tetoAplicado,
    acrescimo,
    qtdAutores,
    valorDevido,
    isento: false,
    motivoIsencao: null,
    memoria,
    baseLegal,
  });
}

interface Parciais {
  valorBase: number;
  valorBruto: number;
  pisoReais: number | null;
  tetoReais: number | null;
  pisoAplicado: boolean;
  tetoAplicado: boolean;
  acrescimo: number;
  qtdAutores: number;
  valorDevido: number;
  isento: boolean;
  motivoIsencao: string | null;
  memoria: LinhaMemoria[];
  baseLegal: string[];
}

function montar(
  _input: CustasInput,
  tribunal: string,
  tipoAto: string,
  regra: RegraCustas,
  unidade: UnidadeFiscal,
  referencia: string,
  config: ConfigCustas,
  p: Parciais,
): CustasResultado {
  return {
    tribunal,
    tipo_ato: tipoAto,
    valor_base: p.valorBase,
    valor_devido: p.valorDevido,
    isento: p.isento,
    motivo_isencao: p.motivoIsencao,
    regra_aplicada: {
      base_calculo: regra.base_calculo,
      aliquota: regra.aliquota != null ? Number(regra.aliquota) : null,
      valor_fixo_qtd: regra.valor_fixo_qtd != null ? Number(regra.valor_fixo_qtd) : null,
      vigencia_inicio: regra.vigencia_inicio,
      vigencia_fim: regra.vigencia_fim,
      fonte_normativa: regra.fonte_normativa,
      observacoes: regra.observacoes,
    },
    unidade_fiscal: {
      codigo: unidade.codigo,
      ano: unidade.ano,
      valor: Number(unidade.valor),
      vigencia_inicio: unidade.vigencia_inicio,
      fonte_normativa: unidade.fonte_normativa,
      referencia,
    },
    valor_bruto: p.valorBruto,
    piso_reais: p.pisoReais,
    teto_reais: p.tetoReais,
    piso_aplicado: p.pisoAplicado,
    teto_aplicado: p.tetoAplicado,
    acrescimo_litisconsorcio: p.acrescimo,
    qtd_autores: p.qtdAutores,
    memoria: p.memoria,
    tipo_guia: regra.tipo_guia,
    codigo_receita: regra.codigo_receita,
    url_emissao: regra.url_emissao,
    fonte_normativa: regra.fonte_normativa,
    base_legal: p.baseLegal,
    aviso_outras_guias: config.avisos.outras_guias ?? [],
    aviso_emissao: config.avisos.emissao ?? "",
  };
}

function descreverRegra(r: RegraCustas): string {
  if (r.base_calculo === "fixo") {
    return `valor fixo de ${formatarQtd(Number(r.valor_fixo_qtd || 0))} ${r.unidade_fiscal}`;
  }
  return `${formatarQtd(Number(r.aliquota || 0))}% sobre o ${rotuloBase(r.base_calculo).toLowerCase()}`;
}

export function rotuloBase(base: string): string {
  switch (base) {
    case "valor_causa":
      return "Valor da causa";
    case "valor_condenacao":
      return "Valor da condenação (ou da causa atualizado)";
    case "componentes":
      return "Componentes indicados na regra";
    case "valor_credito":
      return "Valor do crédito a satisfazer";
    default:
      return "Valor fixo";
  }
}

function formatarQtd(n: number): string {
  return String(Number(n)).replace(".", ",");
}

function formatarData(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function moeda(n: number): string {
  const [inteiro, frac] = n.toFixed(2).split(".");
  return `R$ ${inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${frac}`;
}

function selecionarUnidadePorCriterio(unidades: UnidadeFiscal[], codigo: string, data: string, criterio: ConfigCustas['criterio_unidade_fiscal']) {
  if (criterio === 'primeiro_dia_mes_recolhimento') return selecionarUnidadeFiscal(unidades, codigo, data);
  parseData(data);
  const candidatas = unidades.filter(u => u.codigo === codigo && u.vigencia_inicio <= data).sort((a,b) => b.vigencia_inicio.localeCompare(a.vigencia_inicio));
  if (!candidatas.length || candidatas[0].ano !== Number(data.slice(0,4))) throw new CustasError(`Unidade ${codigo} não cadastrada para ${data}.`);
  return { unidade: candidatas[0], referencia: data };
}

function selecionarFaixa(faixas: FaixaCustas[], valor: number, unidades: UnidadeFiscal[], data: string, config: ConfigCustas) {
  const candidatas = faixas.map(f => {
    const fator = f.unidade_limite === 'BRL' ? 1 : selecionarUnidadePorCriterio(unidades, f.unidade_limite, data, config.criterio_unidade_fiscal).unidade.valor;
    return { ...f, inferiorReais: Number(f.limite_inferior) * fator, superiorReais: f.limite_superior === null ? null : Number(f.limite_superior) * fator };
  }).filter(f => valor >= f.inferiorReais && (f.superiorReais === null || valor < f.superiorReais));
  if (candidatas.length !== 1) throw new CustasError('Não há uma única faixa válida para o valor informado. Confira a tabela oficial.');
  return candidatas[0];
}

/** Evaluates a bounded dependency graph. No eval or dynamic formulas. */
export function calcularCustas(input: CustasInput, regras: RegraCustas[], unidades: UnidadeFiscal[], config?: ConfigCustas, faixas: FaixaCustas[] = []): CustasResultado {
  const tribunal = (input.tribunal || '').trim().toUpperCase();
  const cfg = config ?? (tribunal === 'TJSP' ? TJSP_CONFIG : undefined);
  if (!cfg || cfg.tribunal !== tribunal || cfg.status !== 'publicado') throw new CustasError('Tribunal não disponível para cálculo.');
  parseData(input.data_ato, 'data do ato');
  const ativas = regras.filter(r => r.tribunal === tribunal && r.tipo_ato === input.tipo_ato && r.vigencia_inicio <= input.data_ato && (!r.vigencia_fim || r.vigencia_fim >= input.data_ato));
  if (!ativas.length) throw new CustasError(`Não há regra de custas cadastrada para ${input.tipo_ato} no ${tribunal} na data ${input.data_ato}.`);
  const ids = [...new Set(ativas.map(r => r.componente ?? 'taxa_judiciaria'))];
  const pendentes = ids.map(id => {
    const grupo = ativas.filter(r => (r.componente ?? 'taxa_judiciaria') === id);
    if (grupo.length !== 1) throw new CustasError(`Vigências sobrepostas no componente ${id}.`);
    return grupo[0];
  }).sort((a,b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  const calculados = new Map<string, CustasResultado>();
  const componentes: ComponenteCustas[] = [];
  while (pendentes.length) {
    const indice = pendentes.findIndex(r => r.base_calculo !== 'componentes' || (r.base_componentes?.length && r.base_componentes.every(id => calculados.has(id))));
    if (indice < 0) throw new CustasError('Dependência de componentes ausente ou circular.');
    const regra = pendentes.splice(indice,1)[0];
    validarRegra(regra);
    const valorBase = regra.base_calculo === 'componentes' ? r2(regra.base_componentes!.reduce((total,id) => total + calculados.get(id)!.valor_devido,0)) : input.valor_base;
    // A zero component base is legitimate after exemption of its dependencies.
    const resultado = calcularComponente({ ...input, valor_base: valorBase }, [regra], unidades, cfg, faixas);
    const id = regra.componente ?? 'taxa_judiciaria';
    calculados.set(id,resultado);
    componentes.push({ componente: id, rotulo: regra.componente_rotulo ?? 'Taxa judiciária', valor: resultado.valor_devido, base_legal: resultado.base_legal, tipo_guia: resultado.tipo_guia, codigo_receita: resultado.codigo_receita, url_emissao: resultado.url_emissao, memoria: resultado.memoria, isento: resultado.isento });
  }
  const principal = calculados.get('taxa_judiciaria') ?? calculados.values().next().value!;
  if (componentes.length === 1) return { ...principal, componentes };
  const total = r2(componentes.reduce((sum,c) => sum + c.valor,0));
  return { ...principal, valor_base: input.valor_base, valor_devido: total, componentes, isento: componentes.every(c => c.isento), motivo_isencao: componentes.every(c => c.isento) ? principal.motivo_isencao : null,
    base_legal: [...new Set(componentes.flatMap(c => c.base_legal))],
    memoria: [...componentes.flatMap(c => c.memoria.map(l => ({ ...l, rotulo: `${c.rotulo}: ${l.rotulo}` }))), { rotulo: 'Total', detalhe: 'Soma dos componentes devidos.', valor: total }],
  };
}

function validarRegra(r: RegraCustas) {
  const nums = [r.aliquota, r.valor_fixo_qtd, r.piso_qtd, r.teto_qtd].filter(n => n !== null && n !== undefined);
  if (nums.some(n => !Number.isFinite(Number(n)) || Number(n) < 0)) throw new CustasError('Regra com valor inválido.');
  if ((r.modelo === 'percentual' || (!r.modelo && r.base_calculo !== 'fixo')) && r.aliquota === null) throw new CustasError('Alíquota não cadastrada.');
  if ((r.modelo === 'fixo' || r.base_calculo === 'fixo') && r.valor_fixo_qtd === null) throw new CustasError('Valor fixo não cadastrado.');
  if (r.piso_qtd !== null && r.teto_qtd !== null && Number(r.piso_qtd) > Number(r.teto_qtd)) throw new CustasError('Piso superior ao teto.');
}
