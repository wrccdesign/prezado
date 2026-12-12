import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';

const NotFound = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    // O fallback da hospedagem pode trazer a canonical estática da home.
    // Não restaurar: a próxima página válida passa a assumir seu próprio SEO.
    document.querySelectorAll('link[rel="canonical"], script[data-static-ld]').forEach(el => el.remove());
  }, [pathname]);
  return <div className="min-h-screen bg-cream text-navy">
    <Helmet>
      <title>Página não encontrada | Honorífico</title>
      <meta name="robots" content="noindex, follow" />
      <meta name="description" content="Esta página não existe. Encontre calculadoras, legislação e outras ferramentas no Honorífico." />
      <meta property="og:title" content="Página não encontrada | Honorífico" />
      <meta property="og:url" content={`https://honorifico.com.br${pathname}`} />
    </Helmet>
    <AppHeader />
    <main className="container px-4 py-24 sm:px-6">
      <p className="text-note text-navy/60">Erro 404</p>
      <h1 className="mt-4 text-h1">Página não encontrada</h1>
      <p className="mt-5 max-w-[60ch] text-body-serif text-navy/75">O endereço pode estar incorreto ou a página não está mais disponível. Você pode continuar pelas ferramentas abaixo.</p>
      <nav aria-label="Alternativas para página não encontrada" className="mt-8 flex flex-wrap gap-6">
        <Link to="/" className="underline underline-offset-4">Voltar ao início</Link>
        <Link to="/calculadoras" className="underline underline-offset-4">Calculadoras</Link>
        <Link to="/legislacao" className="underline underline-offset-4">Legislação</Link>
      </nav>
    </main>
    <AppFooter />
  </div>;
};
export default NotFound;
