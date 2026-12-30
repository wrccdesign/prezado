import { describe, expect, it } from 'vitest';
import { conferirAmostra, enderecoPermitido, formularioPagina, lerPagina, TRF4_BASE } from '../../scripts/trf4/fonte';
const id = '41796038498932132192831518551';
const ementa = '  EMENTA DE TESTE.\nDois  espaços, ação e & entidade.  ';
const decisao = '  DECISÃO INTEGRAL.\n' + 'Texto de teste. '.repeat(400);
function pagina() {
  return new DOMParser().parseFromString(`<input name="hdnPaginaAtual" value="1"><input name="hdnTotalPaginas" value="8"><input name="hdnTotalResultado" value="749">
  <div class="resultadoItem"><input class="chkDocumento" value="${id}"><a class="inteiroTeor" data-link="externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&amp;id_jurisprudencia=${id}"></a>
  <div class="resValueTipoJurisprudencia">Acórdão</div><div><a class="numero-processo">5000000-00.2026.4.04.0000/TRF4</a></div><div>AC - Apelação Cível</div>
  <div class="resLabel">DATA DA PUBLICAÇÃO</div><div>30/11/2026</div>
  <div id="campo-completo-${id}-EMENTA">${ementa.replace('&', '&amp;')}</div>
  <div id="campo-${id}-DECISÃO">Corte visual</div><div id="campo-completo-${id}-DECISÃO">${decisao}</div></div>`, 'text/html');
}
describe('Contrato da fonte pública TRF4, etapa 1', () => {
  it('aceita só ações oficiais e rejeita fontes externas', () => {
    expect(enderecoPermitido(`${TRF4_BASE}externo_controlador.php?acao=jurisprudencia@jurisprudencia/listar_resultados`)).toBe(true);
    expect(enderecoPermitido('https://exemplo.com/externo_controlador.php?acao=jurisprudencia@jurisprudencia/listar_resultados')).toBe(false);
    expect(enderecoPermitido('javascript:alert(1)')).toBe(false);
  });
  it('reproduz opção padrão, campos ocultos e datas visíveis na paginação', () => {
    const d = new DOMParser().parseFromString('<form><input type="hidden" name="token" value="oficial"><select name="selOrdenacao"><option value="1">recentes</option><option value="2">antigos</option></select><input name="dtPublicacaoInicio"><input type="checkbox" name="chkAgruparResultados"></form>', 'text/html');
    const data = formularioPagina(d.querySelector('form')!, '01/11/2026', '30/11/2026', 2);
    expect(data.get('token')).toBe('oficial'); expect(data.get('selOrdenacao')).toBe('1');
    expect(data.get('dtPublicacaoInicio')).toBe('01/11/2026'); expect(data.get('hdnPublicacaoInicio')).toBe('01/11/2026');
    expect(data.get('dtPublicacaoFim')).toBe('30/11/2026'); expect(data.get('hdnPublicacaoFim')).toBe('30/11/2026');
    expect(data.get('hdnPaginaAtual')).toBe('2'); expect(data.get('selTamanhoPagina')).toBe('100');
    expect(data.getAll('selTipoDocumento[]')).toEqual(['1']); expect(data.has('chkAgruparResultados')).toBe(false);
  });
  it('mantém ementa, espaços e quebras e usa o dispositivo completo', () => {
    const [a] = lerPagina(pagina()).itens;
    expect(a.ementa).toBe(ementa); expect(a.decisao).toBe(decisao); expect(a.id).toBe(id); expect(a.uf).toBeNull();
  });
  it('interrompe em publicação fora do período', () => {
    expect(() => conferirAmostra(lerPagina(pagina()), '01/10/2026', '31/10/2026')).toThrow('fora do período');
  });
  it('define ordenação explícita também na pesquisa inicial', () => {
    const d = new DOMParser().parseFromString('<form></form>', 'text/html');
    expect(formularioPagina(d.querySelector('form')!, '30/11/2026', '30/11/2026', 1).get('selOrdenacao')).toBe('1');
  });
  it('lê relatora sem inventar um nome ausente', () => {
    const d = pagina(); d.querySelector('.resultadoItem')!.insertAdjacentHTML('beforeend', '<div class="resLabel">RELATORA</div><div>Nome de teste</div>');
    expect(lerPagina(d).itens[0].relator).toBe('Nome de teste');
  });
  it('interrompe em repetição entre páginas', () => {
    expect(() => conferirAmostra(lerPagina(pagina()), '30/11/2026', '30/11/2026', new Set([id]))).toThrow('repetido');
  });
  it('interrompe em captcha de acesso', () => {
    const d = pagina(); d.body.insertAdjacentHTML('afterbegin', '<div class="g-recaptcha"></div>');
    expect(() => lerPagina(d)).toThrow('Bloqueio');
  });
  it('não confunde menção textual a captcha com desafio de acesso', () => {
    const d = pagina(); d.getElementById(`campo-completo-${id}-EMENTA`)!.textContent = 'Decisão sobre captcha.';
    expect(lerPagina(d).itens).toHaveLength(1);
  });
  it('interrompe se perder o bloco completo da fonte', () => {
    const d = pagina(); d.getElementById(`campo-completo-${id}-EMENTA`)!.remove();
    expect(() => lerPagina(d)).toThrow('Bloco completo ausente');
  });
  it('interrompe se o link apontar para outro identificador', () => {
    const d = pagina(); d.querySelector('.inteiroTeor')!.setAttribute('data-link', `externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&id_jurisprudencia=999`);
    expect(() => lerPagina(d)).toThrow('identificador');
  });
  it('interrompe se o documento não for acórdão', () => {
    const d = pagina(); d.querySelector('.resValueTipoJurisprudencia')!.textContent = 'Decisão monocrática';
    expect(() => conferirAmostra(lerPagina(d), '30/11/2026', '30/11/2026')).toThrow('não é acórdão');
  });
});
