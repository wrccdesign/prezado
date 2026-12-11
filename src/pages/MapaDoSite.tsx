import { Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { MINUTAS } from "@/data/minutas";

const SITE_URL = "https://honorifico.com.br";

const calculadoras = [
  {
    to: "/calculadoras/correcao-monetaria-juros-lei-14905",
    label: "Correção monetária e juros (Lei 14.905/2024)",
    hint: "IPCA, INPC, IGP-M, Selic e Taxa Legal com memória de cálculo mês a mês.",
  },
  {
    to: "/calculadoras/correcao-monetaria-juros-lei-14905/ipca",
    label: "Correção pelo IPCA",
    hint: "Índice legal do Código Civil, usado em condenações cíveis e contratos sem índice próprio.",
  },
  {
    to: "/calculadoras/correcao-monetaria-juros-lei-14905/inpc",
    label: "Correção pelo INPC",
    hint: "Benefícios e atrasados previdenciários, com a série oficial do Banco Central.",
  },
  {
    to: "/calculadoras/correcao-monetaria-juros-lei-14905/igpm",
    label: "Correção pelo IGP-M",
    hint: "Reajuste anual de aluguel e contratos, pelo acumulado de doze meses.",
  },
  {
    to: "/calculadoras/correcao-monetaria-juros-lei-14905/selic",
    label: "Atualização pela Selic",
    hint: "Débitos federais e restituições, com correção e juros em parcela única.",
  },
  {
    to: "/calculadoras/correcao-monetaria-juros-lei-14905/taxa-legal",
    label: "Taxa Legal, Lei 14.905/2024",
    hint: "Juros do art. 406 do Código Civil, Selic deduzido o IPCA, com o corte de 30/08/2024.",
  },
  {
    to: "/calculadoras/prazo-processual",
    label: "Prazo processual",
    hint: "Dias úteis ou corridos, com feriados, suspensões forenses e regra do DJe.",
  },
  {
    to: "/calculadoras/custas-tjsp",
    label: "Custas processuais do TJSP",
    hint: "Taxa judiciária pela Lei 11.608/2003, UFESP vigente, piso, teto e isenções.",
  },
  {
    to: "/calculadoras/operacoes-datas",
    label: "Operações com datas",
    hint: "Soma e subtração de dias úteis ou corridos e diferença entre duas datas.",
  },
  {
    to: "/calculadoras/validador-cpf-cnpj",
    label: "Validador de CPF e CNPJ",
    hint: "Conferência dos dígitos verificadores, sem enviar o número a órgãos públicos.",
  },
  {
    to: "/calculadoras/rescisao-trabalhista",
    label: "Rescisão trabalhista",
    hint: "Verbas rescisórias, aviso prévio, 13º, férias e multa do FGTS.",
  },
  {
    to: "/calculadoras/rescisao-trabalhista/demissao-sem-justa-causa",
    label: "Rescisão na demissão sem justa causa",
    hint: "Pacote completo: aviso prévio, 13º e férias proporcionais e multa de 40% do FGTS.",
  },
  {
    to: "/calculadoras/rescisao-trabalhista/pedido-de-demissao",
    label: "Rescisão no pedido de demissão",
    hint: "O que permanece devido quando a saída parte do empregado.",
  },
  {
    to: "/calculadoras/rescisao-trabalhista/acordo-484a",
    label: "Rescisão por acordo, art. 484-A da CLT",
    hint: "Aviso pela metade, multa de 20% e saque de até 80% do FGTS.",
  },
  {
    to: "/calculadoras/rescisao-trabalhista/justa-causa",
    label: "Rescisão na demissão por justa causa",
    hint: "Saldo de salário e férias vencidas com um terço, sem multa do FGTS.",
  },
  {
    to: "/calculadoras/rescisao-trabalhista/contrato-de-experiencia",
    label: "Rescisão de contrato de experiência",
    hint: "Término no prazo e quebra antecipada pelos arts. 479 e 480 da CLT.",
  },
  {
    to: "/calculadoras/pensao-alimenticia",
    label: "Pensão alimentícia",
    hint: "Faixa de referência pelo binômio necessidade × possibilidade, art. 1.694 do CC.",
  },
];


const plataforma = [
  { to: "/", label: "Início" },
  { to: "/sobre", label: "Quem faz o Honorífico" },
  { to: "/guias", label: "Guias de correção monetária e juros" },
  { to: "/jurisprudencia", label: "Jurisprudência" },
  { to: "/jurisprudencia/tema/dano-moral", label: "Jurisprudência sobre dano moral" },
  { to: "/jurisprudencia/tema/dano-material", label: "Jurisprudência sobre dano material" },
  { to: "/jurisprudencia/tema/plano-de-saude", label: "Jurisprudência sobre plano de saúde" },
  { to: "/jurisprudencia/tema/usucapiao", label: "Jurisprudência sobre usucapião" },
  { to: "/jurisprudencia/tema/atraso-de-voo", label: "Jurisprudência sobre atraso e cancelamento de voo" },
  { to: "/jurisprudencia/tema/cartao-consignado-rmc", label: "Jurisprudência sobre cartão consignado e RMC" },
  { to: "/jurisprudencia/tema/execucao-e-penhora", label: "Jurisprudência sobre execução e penhora de salário" },
  { to: "/jurisprudencia/tema/contratos-agrarios", label: "Jurisprudência sobre arrendamento rural e CPR" },
  { to: "/diagnostico", label: "Diagnóstico jurídico" },
  { to: "/peticao", label: "Gerador de petições" },
  { to: "/chat", label: "Chat jurídico" },
  { to: "/calculadoras", label: "Todas as calculadoras" },
  { to: "/modelos-de-minutas", label: "Modelos de minutas" },
  { to: "/comparativo", label: "Comparativo" },
  { to: "/legislacao", label: "Consulta de legislação" },
  { to: "/chatgpt-juridico", label: "ChatGPT jurídico e IA para advogados" },
];

const conta = [
  { to: "/planos", label: "Planos e preços" },
  { to: "/conta", label: "Minha conta" },
  { to: "/historico", label: "Histórico" },
  { to: "/painel-advogado", label: "Painel do advogado" },
  { to: "/auth", label: "Entrar ou criar conta" },
];

const legal = [
  { to: "/termos", label: "Termos e condições" },
  { to: "/reembolso", label: "Política de reembolso" },
  { to: "/privacidade", label: "Aviso de privacidade" },
];

function LinkList({ items }: { items: { to: string; label: string }[] }) {
  return (
    <ul className="space-y-2">
      {items.map(i => (
        <li key={i.to}>
          <Link to={i.to} className="text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline">
            {i.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function MapaDoSite() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />
      <SEO
        title="Mapa do Site | Honorífico"
        description="Navegue por todas as páginas do Honorífico: as sete calculadoras jurídicas, jurisprudência, petições, modelos de minutas, planos e páginas legais."
        path="/mapa-do-site"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Mapa do site", item: `${SITE_URL}/mapa-do-site` },
          ],
        }}
      />

      <main className="container flex-1 py-8 sm:py-12 px-4 sm:px-6 space-y-10">
        <header className="max-w-3xl space-y-3">
          <h1 className="text-2xl sm:text-4xl font-bold font-serif text-foreground">Mapa do site</h1>
          <p className="text-base sm:text-lg text-muted-foreground">
            Todas as páginas públicas do Honorífico em um só lugar, começando pelas sete calculadoras jurídicas.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold font-serif text-foreground">Calculadoras jurídicas</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {calculadoras.map(c => (
              <li key={c.label} className="rounded-lg border border-border p-4">
                <Link to={c.to} className="font-medium text-foreground hover:text-primary underline-offset-4 hover:underline">
                  {c.label}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">{c.hint}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <section className="space-y-4">
            <h2 className="text-xl font-semibold font-serif text-foreground">Plataforma</h2>
            <LinkList items={plataforma} />
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold font-serif text-foreground">Conta e planos</h2>
            <LinkList items={conta} />
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold font-serif text-foreground">Legal</h2>
            <LinkList items={legal} />
          </section>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold font-serif text-foreground">Modelos de minutas</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {MINUTAS.map(m => (
              <li key={m.slug}>
                <Link
                  to={`/modelos-de-minutas/${m.slug}`}
                  className="text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline"
                >
                  {m.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
