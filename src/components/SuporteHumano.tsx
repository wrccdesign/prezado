import { SUPORTE_EMAIL, SUPORTE_FRASE, SUPORTE_MAILTO } from "@/lib/suporte";
import { track } from "@/lib/track";

export function SuporteHumano({ origem, className = "" }: { origem: string; className?: string }) {
  return (
    <section aria-labelledby="suporte-heading" className={`border-t border-cream-dark pt-10 ${className}`}>
      <h2 id="suporte-heading" className="text-h2 text-navy">Dúvida antes ou depois de assinar</h2>
      <p className="mt-3 max-w-[60ch] font-sans text-base text-navy/80">
        Escreva para{" "}
        <a
          href={SUPORTE_MAILTO}
          onClick={() => track("suporte_email_click", { origem })}
          className="font-medium text-navy underline underline-offset-4 hover:text-navy/70"
        >
          {SUPORTE_EMAIL}
        </a>
        . {SUPORTE_FRASE}
      </p>
      <p className="mt-2 max-w-[60ch] font-sans text-note text-navy/70">
        O atendimento cobre uso da plataforma, conta, cobrança e reembolso. Não é consultoria jurídica sobre o caso.
      </p>
    </section>
  );
}
