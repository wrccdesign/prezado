import { useNavigate, useSearchParams } from "react-router-dom";
import { setSignupOrigem, getGa4ClientId, getGa4SessionId } from "@/lib/track";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { getPaymentEnvironmentSafe } from "@/lib/payment-env";
import { SEO } from "@/components/SEO";
import { AppFooter } from "@/components/AppFooter";
import { FaqSection } from "@/components/FaqSection";
import { buildFaqJsonLd, FAQ_PLANOS } from "@/seo/faqData";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Crown, Building2, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription, type PlanId } from "@/hooks/useSubscription";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface PlanFeature {
  label: string;
  free: string | number;
  profissional: string | number;
  escritorio: string | number;
}

// O que cada plano entrega vem primeiro; os limites mensais ficam em tabela própria.
const entregas: PlanFeature[] = [
  { label: "Conferência de minuta na tela, com estado por item e fonte oficial", free: "✓", profissional: "✓", escritorio: "✓" },
  { label: "Calculadoras com memória de cálculo na tela (correção, prazo, custas TJSP, rescisão, pensão, datas, CPF/CNPJ)", free: "Ilimitado", profissional: "Ilimitado", escritorio: "Ilimitado" },
  { label: "Relatório da conferência em PDF e Word, com estado, fonte oficial e data", free: "", profissional: "✓", escritorio: "✓" },
  { label: "Parágrafo para a inicial na correção monetária, com índice, fonte do Banco Central e memória anexa", free: "", profissional: "✓", escritorio: "✓" },
  { label: "Petições para revisar", free: "", profissional: "✓", escritorio: "✓" },
  { label: "Painel do advogado (clientes, petições, modelos)", free: "", profissional: "✓", escritorio: "✓" },
  { label: "Timbre personalizado nas petições (logo e identificação)", free: "", profissional: "", escritorio: "✓" },
  { label: "Memória de cálculo em PDF e Word, com conta", free: "✓", profissional: "✓", escritorio: "✓" },
  { label: "Consulta pública de andamentos e decisões publicadas", free: "✓", profissional: "✓", escritorio: "✓" },
  { label: "Modelos de minutas e petições", free: "✓", profissional: "✓", escritorio: "✓" },
  { label: "Histórico de consultas", free: "✓", profissional: "✓", escritorio: "✓" },
];

const features: PlanFeature[] = [
  { label: "Consultas processuais (andamentos) / mês", free: 20, profissional: 400, escritorio: 1500 },
  { label: "Mensagens no chat / mês", free: 10, profissional: 200, escritorio: 800 },
  { label: "Diagnósticos jurídicos / mês", free: 1, profissional: 60, escritorio: 200 },
  { label: "Análises de documentos / mês", free: 3, profissional: 40, escritorio: 150 },
  { label: "Reanálises incluídas em cada análise (sem consumir cota)", free: 1, profissional: 5, escritorio: 10 },
  { label: "Leituras/OCR de documentos / mês", free: 5, profissional: 80, escritorio: 300 },
  { label: "Petições geradas / mês", free: 0, profissional: 60, escritorio: 200 },
];

// Linhas em que o Escritório tem cota maior que o Profissional, derivadas da mesma tabela de recursos.
const volumeEscritorio = features.filter(
  (f) => typeof f.profissional === "number" && typeof f.escritorio === "number" && f.escritorio > f.profissional,
);

type BillingCycle = "mensal" | "anual";
type MonthlyBillingType = "CREDIT_CARD" | "PIX";

const plans: {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  annualPrice?: string;
  annualMonthly?: string;
  annualPriceId?: string;
  description: string;
  icon: typeof User;
  priceId?: string;
  popular?: boolean;
}[] = [
  {
    id: "free",
    name: "Gratuito",
    price: "R$ 0",
    period: "para sempre",
    description: "Confere e calcula na tela, com a fonte oficial",
    icon: User,
  },
  {
    id: "profissional",
    name: "Profissional",
    price: "R$ 49",
    period: "/mês",
    annualPrice: "R$ 409",
    annualMonthly: "R$ 34,08",
    annualPriceId: "profissional_anual",
    description: "Exporta o relatório da conferência e o parágrafo da inicial",
    icon: Crown,
    priceId: "profissional_mensal",
    popular: true,
  },
  {
    id: "escritorio",
    name: "Escritório",
    price: "R$ 149",
    period: "/mês",
    annualPrice: "R$ 1.249",
    annualMonthly: "R$ 104,08",
    annualPriceId: "escritorio_anual",
    description: "Para escritórios com alto volume de trabalho",
    icon: Building2,
    priceId: "escritorio_mensal",
  },
];

const faqItems = FAQ_PLANOS;

const faqJsonLd = buildFaqJsonLd(faqItems);



export default function Planos() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { planId, isLoading, subscription, isTrial, trialEndsAt } = useSubscription();
  // Teste grátis não é assinatura: não permite troca de plano, só contratação.
  const hasPaidPlan = planId !== "free" && !isTrial;
  const trialEndLabel = trialEndsAt
    ? new Date(trialEndsAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
    : null;
  const [changingPlan, setChangingPlan] = useState<PlanId | null>(null);
  const [cycle, setCycle] = useState<BillingCycle>("mensal");
  
  const [pendingPriceId, setPendingPriceId] = useState<string | null>(null);
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [phone, setPhone] = useState("");
  const [monthlyBillingType, setMonthlyBillingType] = useState<MonthlyBillingType>("CREDIT_CARD");
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const isPastDue = subscription?.status === "past_due";


  useEffect(() => {
    const returned =
      searchParams.get("checkout") === "success" ||
      window.location.pathname === "/planos/pagamento/sucesso";
    if (returned) {
      toast.success("Pagamento realizado! Ativando seu plano...");
      // purchase é enviado pelo servidor quando o Asaas confirma o pagamento.
      // Webhook can take a few seconds, poll the subscription query.
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        window.dispatchEvent(new Event("refetch-subscription"));
        if (attempts >= 6) clearInterval(interval);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [searchParams, user?.id]);

  // Asaas não faz rateio proporcional: alterações valem na cobrança seguinte.

  const handleSubscribe = async (plan: typeof plans[number]) => {
    if (!user) {
      setSignupOrigem("planos");
      navigate("/auth", { state: { redirectTo: "/planos" } });
      return;
    }
    const annual = cycle === "anual" && !!plan.annualPriceId;
    const priceId = annual ? plan.annualPriceId! : plan.priceId;
    if (!priceId) return;

    // Already on a recurring plan and staying monthly: change the existing
    // subscription in-app instead of opening a second checkout.
    if (hasPaidPlan && !annual) {
      setChangingPlan(plan.id);
      try {
        const { data, error } = await supabase.functions.invoke("asaas-billing-account", {
          body: { action: "change-plan", newPriceId: priceId },
        });
        if (error) throw new Error(error.message);
        if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
        toast.success((data as { message?: string }).message || "Plano atualizado.");
        window.dispatchEvent(new Event("refetch-subscription"));
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Erro ao trocar de plano");
      } finally {
        setChangingPlan(null);
      }
      return;
    }

    setPendingPriceId(priceId);
  };

  const startCheckout = async () => {
    // Trava de duplo clique: um pedido de cada vez.
    if (!pendingPriceId || isCheckoutLoading) return;
    const digits = cpfCnpj.replace(/\D/g, "");
    if (digits.length !== 11 && digits.length !== 14) {
      toast.error("Informe um CPF ou CNPJ válido.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      toast.error("Informe um telefone com DDD.");
      return;
    }
    setIsCheckoutLoading(true);
    try {
      const valor = Number(
        (plans.flatMap((pl) => [
          [pl.priceId, pl.price],
          [pl.annualPriceId, pl.annualPrice],
        ]).find(([id]) => id === pendingPriceId)?.[1] ?? "0").replace(/[^\d,]/g, "").replace(",", "."),
      );
      void valor;
      // Liga o pagamento futuro ao visitante do GA4 (purchase enviado pelo servidor).
      const cid = getGa4ClientId();
      if (cid && user?.id) {
        await supabase.from("profiles").update({ ga4_client_id: cid, ga4_session_id: getGa4SessionId() }).eq("user_id", user.id);
      }
    } catch { /* ignore */ }
    try {
      const { data, error } = await supabase.functions.invoke("asaas-create-checkout", {
        body: {
          priceId: pendingPriceId,
          cpfCnpj: digits,
          phone: phoneDigits,
          billingType: pendingPriceId.endsWith("_mensal") ? monthlyBillingType : undefined,
          returnUrl: `${window.location.origin}/planos?checkout=success`,
        },
      });
      if (error) {
        // A função devolve a mensagem legível no corpo da resposta.
        let detail = "";
        const context = (error as { context?: Response }).context;
        if (context && typeof context.json === "function") {
          const body = await context.json().catch(() => null);
          detail = (body as { error?: string } | null)?.error ?? "";
        }
        throw new Error(detail || error.message);
      }
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      const checkoutUrl = (data as { checkoutUrl?: string }).checkoutUrl;
      if (!checkoutUrl) throw new Error("URL de checkout não retornada");
      const opened = window.open(checkoutUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        toast.error("Seu navegador bloqueou a janela de pagamento.", {
          description: "Toque em abrir para continuar.",
          action: {
            label: "Abrir pagamento",
            onClick: () => window.open(checkoutUrl, "_blank", "noopener,noreferrer"),
          },
          duration: 15000,
        });
      }
      // Fecha o diálogo: evita um segundo pedido e uma assinatura duplicada.
      setPendingPriceId(null);
      setCpfCnpj("");
      setPhone("");
      setIsCheckoutLoading(false);

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "";
      if (message.toLowerCase().includes("pix")) {
        setMonthlyBillingType("CREDIT_CARD");
        toast.error(message);
      } else {
        toast.error(
          message
            ? "Não foi possível iniciar o pagamento: " + message
            : "Não foi possível iniciar o pagamento. Tente novamente em instantes.",
        );
      }
      setIsCheckoutLoading(false);
    }

  };



  return (
    <div className="flex min-h-screen flex-col bg-cream text-navy">
      <AppHeader />

      <SEO
        title="Planos e preços | Honorífico"
        description="Gratuito, Profissional (R$ 49/mês) e Escritório. 7 dias grátis no Profissional a partir da primeira Análise, Diagnóstico ou Petição, sem cartão. Pagamento em reais."
        path="/planos"
        image="/og/planos.jpg"
        imageAlt="Planos e preços do Honorífico a partir de R$ 49 por mês"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: "Honorífico, IA jurídica",
            description:
              "Cálculos e prazos jurídicos com fonte oficial, mais petições, análise de documentos e consulta processual com IA.",
            brand: { "@type": "Brand", name: "Honorífico" },
            offers: [
              {
                "@type": "Offer",
                name: "Gratuito",
                price: "0",
                priceCurrency: "BRL",
                url: "https://honorifico.com.br/planos",
              },
              {
                "@type": "Offer",
                name: "Profissional",
                price: "49",
                priceCurrency: "BRL",
                url: "https://honorifico.com.br/planos",
              },
              {
                "@type": "Offer",
                name: "Escritório",
                price: "149",
                priceCurrency: "BRL",
                url: "https://honorifico.com.br/planos",
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Início", item: "https://honorifico.com.br/" },
              { "@type": "ListItem", position: 2, name: "Planos", item: "https://honorifico.com.br/planos" },
            ],
          },
          faqJsonLd,
        ]}

      />

      <main className="container max-w-[1120px] flex-1 px-4 py-12 sm:px-6 md:py-16">
        <div className="max-w-[60ch] space-y-4">
          <h1 className="text-h1 text-navy">Escolha seu plano</h1>
          <p className="text-body-serif text-navy/80">
            No Gratuito, a conferência da minuta e as calculadoras mostram o resultado na tela,
            inclusive sem conta. Com uma conta grátis, você também baixa a memória de cálculo em PDF ou Word.
            O Profissional leva o trabalho adiante: relatório da conferência em
            PDF ou Word, com estado, fonte oficial e data, e o parágrafo para a inicial na calculadora
            de correção monetária, com a memória de cálculo anexa. O Escritório acrescenta o timbre
            nas petições e mais volume.
          </p>
          <p className="text-note text-navy/70">
            O teste grátis de 7 dias do plano Profissional começa na primeira Análise, Diagnóstico ou Petição, sem cartão.
          </p>
        </div>

        {isPastDue && (
          <div className="mt-8 rounded-lg border border-destructive/40 bg-white p-4 text-sm">
            <p className="text-destructive">Pagamento pendente</p>
            <p className="mt-1 text-navy/70">
              Sua última cobrança falhou. Atualize o meio de pagamento em{" "}
              <button className="underline underline-offset-4 hover:text-gold" onClick={() => navigate("/conta")}>
                Minha conta
              </button>{" "}
              para manter o acesso.
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-2">
          <div className="inline-flex w-fit rounded border border-cream-dark bg-white p-1" role="group" aria-label="Ciclo de cobrança">
            <button
              type="button"
              onClick={() => setCycle("mensal")}
              aria-pressed={cycle === "mensal"}
              className={`rounded px-4 py-2 font-sans text-sm transition-colors duration-150 ${
                cycle === "mensal" ? "bg-navy text-cream" : "text-navy/70 hover:text-navy"
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setCycle("anual")}
              aria-pressed={cycle === "anual"}
              className={`rounded px-4 py-2 font-sans text-sm transition-colors duration-150 ${
                cycle === "anual" ? "bg-navy text-cream" : "text-navy/70 hover:text-navy"
              }`}
            >
              Anual, 30% menor
            </button>
          </div>
          {cycle === "anual" && (
            <p className="text-note text-navy/60">
              Pagamento único de 12 meses, à vista no cartão. Sem renovação automática.
            </p>
          )}
          {isTrial && (
            <p className="text-note text-navy/70">
              Você está no teste grátis do Profissional
              {trialEndLabel ? `. Ele termina em ${trialEndLabel}` : ""} e depois a conta volta
              para o plano Gratuito. Nada foi cobrado.
            </p>
          )}
          {hasPaidPlan && cycle === "mensal" && (
            <p className="text-note text-navy/70">
              Ao trocar de plano, a alteração passa a valer na próxima cobrança. Não há cobrança
              nem crédito proporcional agora.
            </p>
          )}
        </div>



        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = !!user && planId === plan.id;
            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-lg border bg-white p-6 ${
                  plan.popular
                    ? "border-navy/30 shadow-[0_8px_24px_hsl(var(--navy)/0.12)]"
                    : "border-cream-dark"
                }`}
              >
                <div className={`${plan.popular ? "mb-4" : "hidden md:block md:mb-4"} md:min-h-14`}>
                  {plan.popular && <span className="inline-block rounded-sm bg-navy px-2 py-1 text-note font-medium text-cream">Recomendado para advogados autônomos</span>}
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-h3 text-navy">{plan.name}</h2>
                  {isCurrent && (
                    <span className="text-note text-navy/60">
                      {isTrial
                        ? trialEndLabel
                          ? `Teste grátis, termina em ${trialEndLabel}`
                          : "Teste grátis"
                        : "Seu plano"}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-navy/70">{plan.description}</p>

                {cycle === "anual" && plan.annualPrice ? (
                  <div className="mt-5">
                    <span className="font-sans text-3xl font-medium tabular-nums text-navy">{plan.annualPrice}</span>
                    <span className="text-note text-navy/60">/ano</span>
                    <p className="mt-1 text-note text-navy/60">
                      Equivale a {plan.annualMonthly} por mês, economia de 30%
                    </p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <span className="font-sans text-3xl font-medium tabular-nums text-navy">{plan.price}</span>
                    <span className="text-note text-navy/60">{plan.period}</span>
                  </div>
                )}
                {plan.priceId && (
                  <p className="mt-2 text-note text-navy/60">
                    Cobrança em reais (BRL), processada no Brasil. No mensal, escolha cartão com
                    cobrança automática ou Pix com pagamento manual a cada mês. O anual aceita Pix e cartão.
                  </p>
                )}

                <div className="mt-6 flex-1" />

                {plan.id === "free" ? (
                  <Button
                    variant="outline"
                    className="w-full rounded"
                    disabled={!!user && isCurrent}
                    onClick={() => !user && navigate("/auth?mode=signup")}
                  >
                    {user ? (isCurrent ? "Plano atual" : "Incluído na sua conta") : "Criar conta grátis"}
                  </Button>
                ) : cycle === "anual" && plan.annualPriceId ? (
                  <Button
                    className={`w-full rounded ${plan.popular ? "bg-gold text-navy hover:bg-gold-light" : ""}`}
                    disabled={isLoading}
                    onClick={() => handleSubscribe(plan)}
                  >
                    {isCurrent && !isTrial ? "Migrar para o anual" : `Assinar ${plan.name} anual`}
                  </Button>
                ) : isTrial ? (
                  <Button
                    className={`w-full rounded ${plan.popular ? "bg-gold text-navy hover:bg-gold-light" : ""}`}
                    disabled={isLoading}
                    onClick={() => handleSubscribe(plan)}
                  >
                    {`Assinar ${plan.name}`}
                  </Button>
                ) : isCurrent ? (
                  <Button variant="outline" className="w-full rounded" onClick={() => navigate("/conta")}>
                    Gerenciar assinatura
                  </Button>
                ) : hasPaidPlan ? (
                  <Button
                    variant={plan.id === "escritorio" ? "default" : "outline"}
                    className="w-full rounded"
                    disabled={changingPlan !== null}
                    onClick={() => handleSubscribe(plan)}
                  >
                    {changingPlan === plan.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {plan.id === "escritorio" ? `Fazer upgrade para ${plan.name}` : `Mudar para ${plan.name}`}
                  </Button>
                ) : (
                  <Button
                    className={`w-full rounded ${plan.popular ? "bg-gold text-navy hover:bg-gold-light" : ""}`}
                    disabled={isLoading}
                    onClick={() => handleSubscribe(plan)}
                  >
                    Assinar {plan.name}
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        <section className="mt-14 md:mt-16" aria-labelledby="entregas-planos-heading">
          <h2 id="entregas-planos-heading" className="text-h2 text-navy">O que cada plano entrega</h2>
          <div className="mt-8 overflow-hidden rounded-lg border border-cream-dark bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left font-sans">
                <thead>
                  <tr className="border-b border-cream-dark bg-cream/60">
                    <th scope="col" className="px-5 py-4 text-note font-medium text-navy/60">Recurso</th>
                    <th scope="col" className="px-4 py-4 text-right text-note font-medium text-navy/60">Gratuito</th>
                    <th scope="col" className="px-4 py-4 text-right text-note font-medium text-navy/60">Profissional</th>
                    <th scope="col" className="px-5 py-4 text-right text-note font-medium text-navy/60">Escritório</th>
                  </tr>
                </thead>
                <tbody>
                  {entregas.map((feat) => (
                    <tr key={feat.label} className="border-b border-cream-dark last:border-b-0">
                      <th scope="row" className="px-5 py-4 text-sm font-normal text-navy/80">{feat.label}</th>
                      <td className="px-4 py-4 text-right text-sm text-navy tabular-nums">{feat.free === 0 || feat.free === "" ? "Não incluso" : feat.free}</td>
                      <td className="px-4 py-4 text-right text-sm text-navy tabular-nums">{feat.profissional === 0 || feat.profissional === "" ? "Não incluso" : feat.profissional}</td>
                      <td className="px-5 py-4 text-right text-sm text-navy tabular-nums">{feat.escritorio === 0 || feat.escritorio === "" ? "Não incluso" : feat.escritorio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>


        <section className="mt-14 md:mt-16" aria-labelledby="recursos-planos-heading">
          <h2 id="recursos-planos-heading" className="text-h2 text-navy">Limites mensais de uso</h2>
          <p className="mt-3 max-w-[60ch] font-sans text-base text-navy/70">Os limites renovam no primeiro dia de cada mês, no horário de Brasília, e não acumulam.</p>
          <div className="mt-8 overflow-hidden rounded-lg border border-cream-dark bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left font-sans">
                <thead>
                  <tr className="border-b border-cream-dark bg-cream/60">
                    <th scope="col" className="px-5 py-4 text-note font-medium text-navy/60">Recurso</th>
                    <th scope="col" className="px-4 py-4 text-right text-note font-medium text-navy/60">Gratuito</th>
                    <th scope="col" className="px-4 py-4 text-right text-note font-medium text-navy/60">Profissional</th>
                    <th scope="col" className="px-5 py-4 text-right text-note font-medium text-navy/60">Escritório</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feat) => (
                    <tr key={feat.label} className="border-b border-cream-dark last:border-b-0">
                      <th scope="row" className="px-5 py-4 text-sm font-normal text-navy/80">{feat.label}</th>
                      <td className="px-4 py-4 text-right text-sm text-navy tabular-nums">{feat.free === 0 || feat.free === "" ? "Não incluso" : feat.free}</td>
                      <td className="px-4 py-4 text-right text-sm text-navy tabular-nums">{feat.profissional === 0 || feat.profissional === "" ? "Não incluso" : feat.profissional}</td>
                      <td className="px-5 py-4 text-right text-sm text-navy tabular-nums">{feat.escritorio === 0 || feat.escritorio === "" ? "Não incluso" : feat.escritorio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>


        <section className="mt-14 md:mt-16" aria-labelledby="escritorio-heading">
          <h2 id="escritorio-heading" className="text-h2 text-navy">O que o Escritório acrescenta</h2>
          <p className="mt-3 max-w-[60ch] font-sans text-base text-navy/70">
            Tudo o que o Profissional tem, com mais volume por mês e o timbre do escritório nos documentos.
          </p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark md:grid-cols-2">
            <div className="space-y-6 bg-white p-6">
              <div>
                <h3 className="text-h3 text-navy">Timbre nas petições</h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-navy/70">
                  O PDF e o Word saem com o logo e os dados do escritório. No Profissional, a petição leva a
                  assinatura com nome e OAB, sem o timbre.
                </p>
              </div>
              <div>
                <h3 className="text-h3 text-navy">Painel do advogado</h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-navy/70">
                  Clientes, petições e modelos no mesmo lugar, como no Profissional.
                </p>
              </div>
            </div>
            <div className="bg-white p-6">
              <h3 className="text-h3 text-navy">Mais volume por mês</h3>
              <table className="mt-4 w-full border-collapse text-left font-sans">
                <thead>
                  <tr className="border-b border-cream-dark">
                    <th scope="col" className="py-2 pr-3 text-note font-medium text-navy/60">Recurso</th>
                    <th scope="col" className="px-3 py-2 text-right text-note font-medium text-navy/60">Profissional</th>
                    <th scope="col" className="py-2 pl-3 text-right text-note font-medium text-navy/60">Escritório</th>
                  </tr>
                </thead>
                <tbody>
                  {volumeEscritorio.map((feat) => (
                    <tr key={feat.label} className="border-b border-cream-dark last:border-b-0">
                      <th scope="row" className="py-2 pr-3 text-sm font-normal text-navy/80">{feat.label}</th>
                      <td className="px-3 py-2 text-right text-sm text-navy/70 tabular-nums">{feat.profissional}</td>
                      <td className="py-2 pl-3 text-right text-sm font-medium text-navy tabular-nums">{feat.escritorio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div className="mt-8 space-y-1 text-note text-navy/60">
          <p>Pagamentos processados de forma segura. Cancele a qualquer momento.</p>
          <p>Limites são renovados mensalmente, no primeiro dia de cada mês (horário de Brasília).</p>
          <p>Sem conta, cada busca de jurisprudência mostra até 3 decisões.</p>
        </div>

        <FaqSection items={faqItems} className="mt-14 max-w-[760px] border-t border-cream-dark pt-10" />

        <Dialog open={!!pendingPriceId} onOpenChange={(open) => { if (!open) { setPendingPriceId(null); setCpfCnpj(""); setPhone(""); setMonthlyBillingType("CREDIT_CARD"); } }}>
          <DialogContent className="bg-cream text-navy border-cream-dark">
            <DialogHeader>
              <DialogTitle>Dados para a cobrança</DialogTitle>
              <DialogDescription>
                Precisamos do CPF/CNPJ e do telefone do responsável pelo pagamento.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              {pendingPriceId?.endsWith("_mensal") && (
                <div className="space-y-2">
                  <Label>Forma de pagamento mensal</Label>
                  <RadioGroup
                    value={monthlyBillingType}
                    onValueChange={(value) => setMonthlyBillingType(value as MonthlyBillingType)}
                    className="gap-3"
                  >
                    <label className="flex cursor-pointer items-start gap-3 rounded border border-cream-dark bg-white p-3">
                      <RadioGroupItem value="CREDIT_CARD" id="billing-card" className="mt-0.5" />
                      <span>
                        <span className="block text-sm text-navy">Cartão de crédito</span>
                        <span className="block text-note text-navy/60">Cobrança automática todo mês.</span>
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3 rounded border border-cream-dark bg-white p-3">
                      <RadioGroupItem value="PIX" id="billing-pix" className="mt-0.5" />
                      <span>
                        <span className="block text-sm text-navy">Pix</span>
                        <span className="block text-note text-navy/60">Pagamento manual da nova cobrança a cada mês.</span>
                      </span>
                    </label>
                  </RadioGroup>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="cpfCnpj">CPF ou CNPJ</Label>
                <Input
                  id="cpfCnpj"
                  value={cpfCnpj}
                  onChange={(e) => setCpfCnpj(e.target.value)}
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  className="bg-white border-cream-dark"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone com DDD</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  inputMode="tel"
                  className="bg-white border-cream-dark"
                />
              </div>
            </div>
            <p className="text-note text-muted-foreground">
              {getPaymentEnvironmentSafe() === "sandbox"
                ? "Pagamento de teste. Nada será cobrado."
                : "Pagamento real, em produção."}
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setPendingPriceId(null); setCpfCnpj(""); setPhone(""); setMonthlyBillingType("CREDIT_CARD"); }}>
                Cancelar
              </Button>
              <Button
                onClick={startCheckout}
                disabled={isCheckoutLoading}
                className="bg-gold text-navy hover:bg-gold-light"
              >
                {isCheckoutLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Continuar para pagamento
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </main>


      <AppFooter />
    </div>
  );
}
