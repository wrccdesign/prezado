import { useState } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EMBED_CALCULATORS, embedSnippet, partnerCode, PARTNER_PAGE, type EmbedCalculator } from '@/lib/calculatorEmbed';
import { toast } from 'sonner';

export default function CalculatorPartners() {
  const [calculadora, setCalculadora] = useState<EmbedCalculator>('correcao');
  const [parceiro, setParceiro] = useState('');
  const snippet = embedSnippet(calculadora, parceiro);
  const invalid = !!parceiro && partnerCode(parceiro) === 'sem-parceiro';
  return <div className="min-h-screen bg-cream text-navy">
    <AppHeader />
    <SEO title={`${PARTNER_PAGE.heading} | Honorífico`} description={PARTNER_PAGE.description} path={PARTNER_PAGE.path} />
    <main className="container max-w-[1120px] px-4 py-16 sm:px-6 md:py-24">
      <h1 className="text-h1">{PARTNER_PAGE.heading}</h1>
      <p className="mt-5 max-w-[68ch] text-body-serif">Use as calculadoras de correção monetária e rescisão em blogs, sites de escritórios e instituições. Os cálculos continuam gratuitos e usam as mesmas regras do Honorífico.</p>
      <section className="mt-10 max-w-3xl space-y-6" aria-labelledby="incorporar-heading">
        <h2 id="incorporar-heading" className="text-h2">Prepare a calculadora</h2>
        <div className="space-y-2"><Label htmlFor="embed-calculadora">Calculadora</Label><select id="embed-calculadora" value={calculadora} onChange={e => setCalculadora(e.target.value as EmbedCalculator)} className="block h-11 w-full rounded border border-cream-dark bg-white px-3">{Object.entries(EMBED_CALCULATORS).map(([key, value]) => <option key={key} value={key}>{value.title}</option>)}</select></div>
        <div className="space-y-2"><Label htmlFor="embed-parceiro">Identificador do seu site (opcional)</Label><Input id="embed-parceiro" value={parceiro} onChange={e => setParceiro(e.target.value)} placeholder="faculdade-exemplo" maxLength={64} aria-invalid={invalid} aria-describedby="embed-parceiro-help" /><p id="embed-parceiro-help" className="text-note text-navy/70">Use letras minúsculas, números e hífens, sem endereço, e-mail ou dados pessoais. O identificador agrupa eventos de uso, não comprova uma parceria.</p>{invalid && <p className="text-note text-destructive">Revise o identificador antes de copiar.</p>}</div>
        <div className="space-y-2"><Label htmlFor="embed-codigo">Código para incorporar</Label><textarea id="embed-codigo" readOnly value={snippet} className="min-h-56 w-full rounded border border-cream-dark bg-white p-4 font-mono text-sm" /></div>
        <Button disabled={invalid} onClick={async () => { try { await navigator.clipboard.writeText(snippet); toast.success('Código copiado'); } catch { toast.error('Selecione e copie o código acima.'); } }}>Copiar código</Button>
        <p className="text-note text-navy/70">Cole o código na área de HTML do seu site e ajuste a altura, se necessário. Mantenha o link de atribuição abaixo da calculadora. Se o editor bloquear o quadro, use o link direto.</p>
        <p className="text-note text-navy/70">Para exportar a memória de cálculo, a pessoa abre o resultado no Honorífico e cria uma conta gratuita. A IA é separada e usa as cotas do plano ou do teste.</p>
        <a href={`/incorporar/${calculadora}?parceiro=${partnerCode(parceiro)}`} target="_blank" rel="noopener noreferrer" className="inline-block underline underline-offset-4">Conferir calculadora em nova aba</a>
      </section>
    </main>
    <AppFooter />
  </div>;
}
