CREATE TABLE public.custas_tribunais (
 tribunal text PRIMARY KEY, uf text NOT NULL,
 status text NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho','em_revisao','publicado')),
 unidade_fiscal_codigo text,
 criterio_unidade_fiscal text NOT NULL DEFAULT 'data_ato',
 isencoes jsonb NOT NULL DEFAULT '[]'::jsonb,
 litisconsorcio jsonb,
 avisos jsonb NOT NULL DEFAULT '{}'::jsonb
);
REVOKE ALL ON public.custas_tribunais FROM anon, authenticated;
GRANT ALL ON public.custas_tribunais TO service_role;
ALTER TABLE public.custas_tribunais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custas_regras ADD COLUMN componente text NOT NULL DEFAULT 'taxa_judiciaria', ADD COLUMN componente_rotulo text NOT NULL DEFAULT 'Taxa judiciária', ADD COLUMN modelo text NOT NULL DEFAULT 'percentual', ADD COLUMN base_componentes text[] NOT NULL DEFAULT '{}', ADD COLUMN ordem integer NOT NULL DEFAULT 0;
UPDATE public.custas_regras SET modelo = 'fixo' WHERE base_calculo = 'fixo';
CREATE INDEX custas_regras_tribunal_ato_componente_idx ON public.custas_regras (tribunal, tipo_ato, componente, vigencia_inicio);
CREATE TABLE public.custas_faixas (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 regra_id uuid NOT NULL REFERENCES public.custas_regras(id),
 ordem integer NOT NULL,
 limite_inferior numeric NOT NULL DEFAULT 0,
 limite_superior numeric,
 unidade_limite text NOT NULL DEFAULT 'BRL',
 valor_qtd numeric NOT NULL,
 aliquota_excedente numeric,
 UNIQUE(regra_id, ordem)
);
REVOKE ALL ON public.custas_faixas FROM anon, authenticated;
GRANT ALL ON public.custas_faixas TO service_role;
ALTER TABLE public.custas_faixas ENABLE ROW LEVEL SECURITY;
INSERT INTO public.custas_tribunais (tribunal,uf,status,unidade_fiscal_codigo,criterio_unidade_fiscal,isencoes,litisconsorcio,avisos) VALUES (
'TJSP','SP','publicado','UFESP','primeiro_dia_mes_recolhimento',
'[{"flag":"justica_gratuita","texto":"Beneficiário da justiça gratuita: isento do recolhimento (art. 5º, LXXIV, da CF e art. 98 do CPC)."},{"flag":"parte_isenta","texto":"Parte isenta por qualidade: União, Estado, Município, respectivas autarquias e fundações e o Ministério Público (art. 6º da Lei Estadual 11.608/2003)."},{"flag":"natureza_isenta","texto":"Feito isento pela natureza: jurisdição de menores, acidentes do trabalho, alimentos cuja prestação mensal não seja superior a 2 salários mínimos e ações de competência dos Juizados Especiais, somente em 1ª instância (art. 6º da Lei Estadual 11.608/2003)."}]'::jsonb,
'{"grupo_autores":10,"acrescimo_qtd":10,"primeiro_grupo_coberto":true}'::jsonb,
'{"outras_guias":["A DARE cobre apenas a taxa judiciária. Ela não abrange as demais despesas do processo.","As despesas processuais (porte de remessa e retorno, diligências cartorárias e afins) são recolhidas em guia FEDTJ.","As diligências do oficial de justiça são recolhidas em guia GRD, uma por ato de citação/intimação."],"emissao":"A DARE emitida vence em 5 dias corridos contados da emissão, prorrogando-se para o primeiro dia útil seguinte quando o vencimento cair em dia não útil.","base_legal_isencao":"Art. 6º da Lei Estadual 11.608/2003; art. 98 do CPC; art. 5º, LXXIV, da CF."}'::jsonb
);