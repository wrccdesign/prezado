import { CUSTAS_PUBLICADOS } from "@/seo/custasTribunais";
import { Link } from "react-router-dom";
import Logo from "@/components/Logo";
import { SUPORTE_EMAIL, SUPORTE_FRASE, SUPORTE_MAILTO } from "@/lib/suporte";

export function AppFooter({ showOfficialSources = false }: { showOfficialSources?: boolean }) {
  return (
    <footer className="bg-navy border-t border-gold/12 py-14 mt-auto">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-6 mb-12">
          <div>
            <h4 className="font-sans font-medium text-cream text-sm mb-4">Calculadoras</h4>
            <ul className="space-y-2">
              {[
                { label: "Correção monetária e juros", to: "/calculadoras/correcao-monetaria-juros-lei-14905" },
                { label: "Prazo processual", to: "/calculadoras/prazo-processual" },
                ...CUSTAS_PUBLICADOS.map(t => ({ label: `Custas do ${t.tribunal}`, to: t.path })),
                { label: "Operações com datas", to: "/calculadoras/operacoes-datas" },
                { label: "Validador CPF/CNPJ", to: "/calculadoras/validador-cpf-cnpj" },
                { label: "Rescisão trabalhista", to: "/calculadoras/rescisao-trabalhista" },
                { label: "Pensão alimentícia", to: "/calculadoras/pensao-alimenticia" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-cream/50 hover:text-gold transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-medium text-cream text-sm mb-4">Plataforma</h4>
            <ul className="space-y-2">
              {[
                { label: "Jurisprudência", to: "/jurisprudencia" },
                { label: "Jurisprudência do STJ", to: "/jurisprudencia/stj" },
                { label: "Legislação oficial (CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP, CPP)", to: "/legislacao" },
                { label: "Diagnóstico jurídico", to: "/diagnostico" },
                { label: "Petições", to: "/peticao" },
                { label: "Chat jurídico", to: "/chat" },
                { label: "Painel do advogado", to: "/painel-advogado" },
                { label: "Modelos de minutas", to: "/modelos-de-minutas" },
                { label: "Por que o Honorífico", to: "/comparativo" },
                { label: "Como advogados usam", to: "/como-advogados-usam" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-cream/50 hover:text-gold transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-medium text-cream text-sm mb-4">Conta</h4>
            <ul className="space-y-2">
              {[
                { label: "Planos e preços", to: "/planos" },
                { label: "Minha conta", to: "/conta" },
                { label: "Histórico", to: "/historico" },
                { label: "Mapa do site", to: "/mapa-do-site" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-cream/50 hover:text-gold transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-sans font-medium text-cream text-sm mb-4">Legal</h4>
            <ul className="space-y-2">
              {[
                { label: "Termos e condições", to: "/termos" },
                { label: "Política de reembolso", to: "/reembolso" },
                { label: "Aviso de privacidade", to: "/privacidade" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-cream/50 hover:text-gold transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h4 className="font-sans font-medium text-cream text-sm mb-4">Sobre</h4>
            <Link to="/sobre" className="inline-block text-sm text-cream/50 hover:text-gold transition-colors mb-4">Quem faz o Honorífico</Link>
            <div className="mb-3">
              <Logo className="h-7" />
            </div>
            <p className="text-sm text-cream/50 leading-relaxed">
              Diagnóstico, análise de documentos, consulta processual e petição, com precedentes do CNJ. Calculadoras com séries do Banco Central e memória de cálculo.
            </p>
            <p className="text-sm text-cream/72 mt-3 leading-relaxed">
              Suporte por e-mail:{" "}
              <a href={SUPORTE_MAILTO} className="underline underline-offset-4 hover:text-cream">{SUPORTE_EMAIL}</a>
              . {SUPORTE_FRASE}
            </p>
            <p className="text-xs text-cream/40 mt-3 leading-relaxed">
              Pagamentos processados com segurança via <strong className="text-cream/72">Asaas</strong>.
            </p>
          </div>
        </div>

        {showOfficialSources && (
          <nav aria-label="Fontes oficiais do Honorífico" className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream/15 pt-5 text-sm text-cream/72">
            <span className="font-medium">Fontes oficiais</span>
            {[
              { label: "Planalto", url: "https://www.planalto.gov.br/ccivil_03/" },
              { label: "CNJ/DataJud", url: "https://www.cnj.jus.br/sistemas/datajud/" },
              { label: "Séries Oficiais do Banco Central", url: "https://www3.bcb.gov.br/sgspub/" },
            ].map(source => <a key={source.label} href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-cream">{source.label}</a>)}
          </nav>
        )}

        <div className="border-t border-gold/12 pt-5 flex flex-col items-center gap-2 text-center">
          <p className="text-xs text-cream/40">
            © {new Date().getFullYear()} Honorífico. Todos os direitos reservados.
          </p>
          <p className="text-xs text-cream/40">
            Desenvolvido por{" "}
            <a
              href="https://www.wrcc.design"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold transition-colors underline underline-offset-2"
            >
              WRCC Design
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
