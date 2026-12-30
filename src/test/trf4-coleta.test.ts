import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { coletar, dataIso, erroArmazenamento, itensParaGravar, lerResposta, mesAnterior, MAX_BYTES } from '../../supabase/functions/ingest-trf4/coleta';
import { lerPagina } from '../../scripts/trf4/fonte';
import { formularioPagina } from '../../scripts/trf4/fonte';
import { parseHTML } from 'linkedom';
const id = '41796038498932132192831518551';
function html(page=1, texto='  Ementa de teste.\nDois  espaços.  ') {
 return `<form id="frmJurisprudenciaResultado"><input name="hdnPaginaAtual" value="${page}"><input name="hdnTotalPaginas" value="1"><input name="hdnTotalResultado" value="1"><input name="tokenPortal" value="sintetico"></form>
 <div class="resultadoItem"><input class="chkDocumento" value="${id}"><a class="inteiroTeor" data-link="externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&amp;id_jurisprudencia=${id}"></a><div class="resValueTipoJurisprudencia">Acórdão</div><div><a class="numero-processo">5000000-00.2026.4.04.0000</a></div><div>AC</div><div class="resLabel">DATA DA PUBLICAÇÃO</div><div>30/11/2026</div><div id="campo-completo-${id}-EMENTA">${texto}</div><div id="campo-completo-${id}-DECISÃO">Dispositivo literal.</div></div>`;
}
const parse = (s: string) => new DOMParser().parseFromString(s,'text/html');
function response(s: string) { return new Response(Uint8Array.from(Array.from(s).map(c=>c.charCodeAt(0))),{headers:{'Content-Type':'text/html; charset=ISO-8859-1'}}); }
function harness() {
 let now = 0; const calls: { name: string; args: any }[] = [];
 const rpc = vi.fn(async (name: string,args: any): Promise<any> => { calls.push({name,args});
  if(name==='trf4_reservar')return { token:'token',ciclo:{id:'ciclo',inicio:'2026-11-30',fim:'2026-11-30',proxima_pagina:1,sessao:{}} };
  if(name==='trf4_requisicao')return 0;
  if(name==='trf4_confirmar_pagina')return {novos:1,atualizados:0,concluido:true};
 });
 const fetch = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response('<form id="frmJurisprudenciaPesquisa"><input name="hdnPublicacaoInicio"><select name="selTipoDocumento[]"><option value="1">Acórdão</option></select></form>'));
 fetch.mockResolvedValueOnce(response('<form id="frmJurisprudenciaPesquisa"><input name="hdnPublicacaoInicio"><select name="selTipoDocumento[]"><option value="1">Acórdão</option></select></form>')).mockResolvedValueOnce(response(html()));
 return { calls, rpc, fetch, parse, agora:()=>now, esperar:vi.fn(async(ms:number)=>{now+=ms;}) };
}
describe('Coleta TRF4 retomável',()=>{
 it('registra o motivo objetivo sem expor contexto interno do banco',()=>{expect(erroArmazenamento('Identificador repetido')).toBe('Identificador repetido');expect(erroArmazenamento('Detalhe com conteúdo privado')).toBe('Falha de armazenamento.');});
 it('serializa controles múltiplos e desativados como o navegador, com o leitor do serviço',()=>{
  const markup='<form><input type="checkbox" name="chkAgruparResultados" checked disabled><input type="checkbox" name="checkedDefault" checked><select multiple="true" name="selClasse[]"><option value="AC">AC</option></select><select name="rdoOrdem"><option value="1">Recentes</option></select></form>';
  const browser=formularioPagina(parse(markup).querySelector('form')!,'30/11/2026','30/11/2026',1);
  const service=formularioPagina(parseHTML(markup).document.querySelector('form')! as unknown as HTMLFormElement,'30/11/2026','30/11/2026',1);
  expect([...service.entries()]).toEqual([...browser.entries()]);expect(service.has('selClasse[]')).toBe(false);expect(service.has('chkAgruparResultados')).toBe(false);expect(service.get('checkedDefault')).toBe('on');
 });
 beforeEach(()=>vi.stubGlobal('AbortSignal',{timeout:()=>undefined}));
 afterEach(()=>vi.unstubAllGlobals());
 it('calcula mês anterior em Brasília, incluindo virada de ano',()=>{expect(mesAnterior(new Date('2027-01-01T04:00:00Z'))).toEqual({inicio:'2026-12-01',fim:'2026-12-31'}); expect(mesAnterior(new Date('2027-01-01T01:00:00Z'))).toEqual({inicio:'2026-11-01',fim:'2026-11-30'});});
 it('calcula fevereiro bissexto',()=>expect(mesAnterior(new Date('2024-03-16T12:00:00Z'))).toEqual({inicio:'2024-02-01',fim:'2024-02-29'}));
 it('não inventa data ausente nem aceita data impossível',()=>{expect(dataIso(null)).toBeNull();expect(()=>dataIso('31/02/2026')).toThrow();});
 it('retém CPF sem alterar ementa ou dispositivo',()=>{const p=lerPagina(parse(html(1,'CPF 123.456.789-09')));const [a]=itensParaGravar(p);expect(a.privacidade_pendente).toBe(true);expect(a.ementa).toBe(p.itens[0].ementa);expect(a.decisao).toBe(p.itens[0].decisao);});
 it('retém caso contextual de saúde e mantém o original',()=>{const text='O autor foi diagnosticado com doença.';expect(itensParaGravar(lerPagina(parse(html(1,text))))[0]).toMatchObject({ementa:text,privacidade_pendente:true});});
 it('não marca texto sintético sem sinal e preserva espaços',()=>expect(itensParaGravar(lerPagina(parse(html())))[0]).toMatchObject({ementa:'  Ementa de teste.\nDois  espaços.  ',privacidade_pendente:false}));
 it('decodifica ISO-8859-1 e mede bytes',async()=>{const r=await lerResposta(response('ação'));expect(r.html).toBe('ação');expect(r.bytes).toBe(4);});
 it('recusa resposta excessiva pelo cabeçalho',async()=>{await expect(lerResposta(new Response('x',{headers:{'content-type':'text/html','content-length':String(MAX_BYTES+1)}}))).rejects.toThrow('limite');});
 it('recusa resposta não HTML e erro HTTP',async()=>{await expect(lerResposta(new Response('{}',{headers:{'content-type':'application/json'}}))).rejects.toThrow('HTML');await expect(lerResposta(new Response('',{status:403}))).rejects.toThrow('tribunal');});
 it('grava página e sessão de forma atômica, preservando o texto',async()=>{const d=harness();const result=await coletar('ciclo',false,d);expect(result).toMatchObject({status:'concluido',paginas:1,novos:1});const save=d.calls.find(c=>c.name==='trf4_confirmar_pagina')!;expect(save.args.p_itens[0].ementa).toBe('  Ementa de teste.\nDois  espaços.  ');expect(save.args.p_sessao.form).toContainEqual(['tokenPortal','sintetico']);expect(d.fetch.mock.calls[1][1]?.redirect).toBe('error');});
 it('aguarda intervalo persistido antes de acessar o tribunal',async()=>{const d=harness();d.rpc.mockImplementationOnce(async()=>({token:'token',ciclo:{inicio:'2026-11-30',fim:'2026-11-30',proxima_pagina:1,sessao:{}}})).mockImplementationOnce(async()=>3000);await coletar('ciclo',false,d);expect(d.esperar).toHaveBeenCalledWith(3000);expect(d.calls.filter(c=>c.name==='trf4_confirmar_pagina')).toHaveLength(1);});
 it('não acessa rede quando existe outra reserva',async()=>{const d=harness();d.rpc.mockResolvedValueOnce({ocupado:true});expect(await coletar('ciclo',false,d)).toEqual({ocupado:true});expect(d.fetch).not.toHaveBeenCalled();});
 it('não retoma ciclo interrompido implicitamente',async()=>{const d=harness();d.rpc.mockResolvedValueOnce({interrompido:true});await coletar('ciclo',false,d);expect(d.fetch).not.toHaveBeenCalled();expect(d.rpc).toHaveBeenCalledWith('trf4_reservar',{p_ciclo:'ciclo',p_retomar:false});});
 it('para em erro de rede, registra interrupção e não grava página',async()=>{const d=harness();d.fetch.mockReset().mockRejectedValue(new Error('network'));expect(await coletar('ciclo',false,d)).toMatchObject({status:'interrompido',paginas:0});expect(d.calls.some(c=>c.name==='trf4_confirmar_pagina')).toBe(false);expect(d.calls.at(-1)).toMatchObject({name:'trf4_encerrar',args:{p_erro:expect.any(String)}});expect(d.fetch).toHaveBeenCalledTimes(1);});
 it('para em captcha sem prosseguir para outra página',async()=>{const d=harness();d.fetch.mockReset().mockResolvedValue(response('<div class="g-recaptcha"></div>'));expect(await coletar('ciclo',false,d)).toMatchObject({status:'interrompido'});expect(d.fetch).toHaveBeenCalledTimes(1);});
 it('não confirma página diferente da solicitada',async()=>{const d=harness();d.fetch.mockReset().mockResolvedValueOnce(response('<form><input name="hdnPublicacaoInicio"><select name="selTipoDocumento[]"><option value="1"></option></select></form>')).mockResolvedValueOnce(response(html(2)));expect(await coletar('ciclo',false,d)).toMatchObject({status:'interrompido',paginas:0});});
 it('retoma pelo cursor salvo e aceita fragmento AJAX sem perder campos anteriores',async()=>{
  const d=harness();d.rpc.mockResolvedValueOnce({token:'token',ciclo:{id:'ciclo',inicio:'2026-11-30',fim:'2026-11-30',proxima_pagina:2,sessao:{form:[['tokenAnterior','sintetico'],['rdoCampo','E']]}}});
  d.fetch.mockReset().mockResolvedValue(response(html(2).replace('<form id="frmJurisprudenciaResultado">','<div>').replace('</form>','</div>').replace('name="hdnTotalPaginas" value="1"','name="hdnTotalPaginas" value="2"').replace('name="hdnTotalResultado" value="1"','name="hdnTotalResultado" value="101"')));
  expect(await coletar('ciclo',true,d)).toMatchObject({status:'concluido',paginas:1});expect(d.fetch).toHaveBeenCalledTimes(1);
  const save=d.calls.find(c=>c.name==='trf4_confirmar_pagina')!;expect(save.args.p_pagina).toBe(2);expect(save.args.p_sessao.form).toContainEqual(['tokenAnterior','sintetico']);expect(save.args.p_sessao.form).toContainEqual(['hdnPaginaAtual','3']);
 });
 it('limita uma chamada a dez páginas e deixa continuação pendente',async()=>{
  const d=harness();const base=d.rpc.getMockImplementation()!;
  d.rpc.mockImplementation(async(name,args)=>name==='trf4_confirmar_pagina'?{novos:1,atualizados:0,concluido:false}:base(name,args));
  d.rpc.mockResolvedValueOnce({token:'token',ciclo:{id:'ciclo',inicio:'2026-11-30',fim:'2026-11-30',proxima_pagina:1,sessao:{form:[['rdoCampo','E']]}}});
  let p=0;d.fetch.mockReset().mockImplementation(async()=>response(html(++p).replace('name="hdnTotalPaginas" value="1"','name="hdnTotalPaginas" value="11"').replace('name="hdnTotalResultado" value="1"','name="hdnTotalResultado" value="1100"')));
  expect(await coletar('ciclo',false,d)).toMatchObject({status:'pendente',paginas:10});expect(d.fetch).toHaveBeenCalledTimes(10);
 });
 it('não inicia nova página sem tempo para concluir o acesso',async()=>{
  const d=harness();d.rpc.mockResolvedValueOnce({token:'token',ciclo:{id:'ciclo',inicio:'2026-11-30',fim:'2026-11-30',proxima_pagina:2,sessao:{form:[['rdoCampo','E']]}}});
  d.agora=vi.fn().mockReturnValueOnce(0).mockReturnValue(80000);
  expect(await coletar('ciclo',false,d)).toMatchObject({status:'pendente',paginas:0});expect(d.fetch).not.toHaveBeenCalled();
 });
 it('para se a gravação falhar, sem buscar nova página',async()=>{const d=harness();const base=d.rpc.getMockImplementation()!;d.rpc.mockImplementation(async(name,args)=>{if(name==='trf4_confirmar_pagina')throw new Error('db');return base(name,args);});expect(await coletar('ciclo',false,d)).toMatchObject({status:'interrompido',paginas:0});expect(d.fetch).toHaveBeenCalledTimes(2);});
});
