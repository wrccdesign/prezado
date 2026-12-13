import { Link } from 'react-router-dom';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { SEO } from '@/components/SEO';
import { ROUTE_META } from '@/seo/routeMeta';

const grupos = [
  { title: 'Calculadoras jurídicas', prefix: '/calculadoras' },
  { title: 'Guias', prefix: '/guias' },
  { title: 'Legislação', prefix: '/legislacao' },
  { title: 'Jurisprudência', prefix: '/jurisprudencia' },
  { title: 'Modelos de minutas', prefix: '/modelos-de-minutas' },
];

export default function MapaDoSite() {
  const outros = ROUTE_META.filter(m => !grupos.some(g => m.path === g.prefix || m.path.startsWith(`${g.prefix}/`)));
  return <div className="min-h-screen bg-cream text-navy"><AppHeader />
    <SEO title="Mapa do site | Honorífico" description="Todas as páginas públicas do Honorífico." path="/mapa-do-site" />
    <main className="mx-auto w-full max-w-[1120px] px-6 py-16 md:py-24">
      <h1 className="text-h1 text-navy">Mapa do site</h1>
      <p className="mt-4 max-w-[60ch] text-body-serif text-navy/80">As mesmas páginas públicas que aparecem nos sitemaps: calculadoras gratuitas, guias, legislação e recursos do Honorífico.</p>
      {[...grupos.map(g => ({ title: g.title, items: ROUTE_META.filter(m => m.path === g.prefix || m.path.startsWith(`${g.prefix}/`)) })), { title: 'Outras páginas públicas', items: outros }].map(g => <section key={g.title} className="mt-12 border-t border-cream-dark pt-8">
        <h2 className="text-h2 text-navy">{g.title}</h2>
        <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">{g.items.map(m => <li key={m.path}><Link to={m.path} className="text-sm text-navy underline-offset-4 hover:underline">{m.title.replace(/ \| Honorífico$/, '')}</Link></li>)}</ul>
      </section>)}
    </main><AppFooter /></div>;
}
