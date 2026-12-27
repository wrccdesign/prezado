import { useLocation, useNavigate } from 'react-router-dom';
import { CalculatorLanding } from '@/components/calculators/CalculatorLanding';
import { CustasCalc } from '@/components/calculators/CustasCalc';
import { CUSTAS_PUBLICADOS, custasPorPath } from '@/seo/custasTribunais';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import NotFound from '@/pages/NotFound';

export default function CustasTribunalLanding() {
 const { pathname } = useLocation();
 const navigate = useNavigate();
 const t = custasPorPath(pathname);
 if (!t) return <NotFound />;
 return <CalculatorLanding title={t.title} description={t.description} path={t.path}
   seoTitle={t.seoTitle} seoDescription={t.seoDescription} keywords={t.keywords} features={t.features}
   faq={t.faq} content={<>{t.sections.map(s => <section key={s.title}>
     <h2 className="text-h3 text-navy">{s.title}</h2>{s.text.split('\n\n').map(p => <p key={p}>{p}</p>)}
   </section>)}</>}>
   <div className="mb-6 space-y-2">
     <Label htmlFor="custas-tribunal">Tribunal</Label>
     <Select value={t.path} onValueChange={path => navigate(path)}>
       <SelectTrigger id="custas-tribunal" className="h-11"><SelectValue /></SelectTrigger>
       <SelectContent>{CUSTAS_PUBLICADOS.map(c => <SelectItem key={c.path} value={c.path}>{c.tribunal}, {c.uf}</SelectItem>)}</SelectContent>
     </Select>
     <p className="text-note text-navy/60">Somente tribunais com regras disponíveis. Novos tribunais dependem de revisão jurídica.</p>
   </div>
   <CustasCalc key={t.tribunal} tribunal={t.tribunal} />
 </CalculatorLanding>;
}
