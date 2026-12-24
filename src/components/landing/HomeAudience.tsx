import { Link } from "react-router-dom";

const publicos = [
  { title: "Advogado solo", text: "Conferência, cálculos e Petição no plano Profissional, por R$ 49 por mês.", link: { label: "Ver o plano Profissional", to: "/planos" } },
  { title: "Escritório pequeno", text: "Timbre do escritório nas peças exportadas e mais volume de uso, por R$ 149 por mês.", link: { label: "Ver o plano Escritório", to: "/planos" } },
  { title: "Estudante", text: "Leis no texto oficial, calculadoras e conferência de minuta por R$ 0.", link: { label: "Consultar a legislação", to: "/legislacao" } },
  { title: "Instituição", text: "Acesso para equipes de instituições, combinado caso a caso.", link: { label: "Pedir acesso por e-mail", href: "mailto:contato@honorifico.com.br" } },
];

const areas = [
  { area: "Cível e consumidor", uso: "Correção monetária e juros pela Lei 14.905/2024, com memória mês a mês.", to: "/calculadoras/correcao-monetaria-juros-lei-14905", label: "Abrir a calculadora" },
  { area: "Processo civil", uso: "Prazo em dias úteis ou corridos, com feriados e o recesso do art. 220 do CPC.", to: "/calculadoras/prazo-processual", label: "Contar um prazo" },
  { area: "Trabalhista", uso: "Rescisão, incluindo o acordo do art. 484-A da CLT.", to: "/calculadoras/rescisao-trabalhista", label: "Calcular a rescisão" },
  { area: "Família", uso: "Pensão alimentícia pelo binômio do art. 1.694 do Código Civil.", to: "/calculadoras/pensao-alimenticia", label: "Calcular a pensão" },
  { area: "Custas em São Paulo", uso: "Custas do TJSP pela Lei estadual 11.608/2003, com a UFESP vigente.", to: "/calculadoras/custas-tjsp", label: "Calcular as custas" },
  { area: "Penal", uso: "Código Penal e Código de Processo Penal no texto oficial do Planalto.", to: "/legislacao", label: "Abrir a legislação" },
];

const linkClass = "text-sm font-medium text-navy underline decoration-navy/35 underline-offset-4 transition-colors duration-150 hover:decoration-navy";

export function HomeAudience() {
  return (
    <section id="para-quem" className="bg-cream text-navy py-14 md:py-20">
      <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <h2 className="text-h2 md:col-span-5">Para quem é</h2>
          <p className="text-body-serif text-navy/75 max-w-[52ch] md:col-span-7">
            Acesso imediato e preço à vista. Cada perfil começa pelo que usa primeiro.
          </p>
        </div>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2 lg:grid-cols-4">
          {publicos.map((p) => (
            <li key={p.title} className="flex flex-col bg-card p-5">
              <h3 className="text-h3">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75">{p.text}</p>
              {"to" in p.link
                ? <Link to={p.link.to} className={`${linkClass} mt-4 self-start`}>{p.link.label}</Link>
                : <a href={p.link.href} className={`${linkClass} mt-4 self-start `}>{p.link.label}</a>}
            </li>
          ))}
        </ul>

        <h2 className="text-h2 mt-14">Usos por área</h2>
        <div className="mt-6 overflow-hidden rounded-lg border border-cream-dark bg-card">
          <table className="w-full text-left">
            <thead className="sr-only">
              <tr><th scope="col">Área</th><th scope="col">Uso</th><th scope="col">Ferramenta</th></tr>
            </thead>
            <tbody>
              {areas.map((a) => (
                <tr key={a.area} className="flex flex-col gap-1 border-t border-cream-dark px-5 py-4 first:border-t-0 md:table-row md:p-0">
                  <th scope="row" className="font-serif text-lg font-medium md:w-[24%] md:px-5 md:py-4 md:align-top">{a.area}</th>
                  <td className="text-sm leading-relaxed text-navy/75 md:px-5 md:py-4 md:align-top">{a.uso}</td>
                  <td className="mt-1 md:mt-0 md:w-[22%] md:whitespace-nowrap md:px-5 md:py-4 md:text-right md:align-top"><Link to={a.to} className={linkClass}>{a.label}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-note text-navy/65">Cada linha aponta para uma ferramenta que você pode abrir agora. Não é uma lista de acervo por área.</p>
      </div>
    </section>
  );
}
