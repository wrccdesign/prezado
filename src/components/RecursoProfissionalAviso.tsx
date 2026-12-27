import { Link, useLocation } from "react-router-dom";
import { setSignupOrigem, track } from "@/lib/track";
import { RECURSO_ROTULO, type RecursoPago } from "@/lib/planoRecursos";

/** Aviso exibido quando uma conta sem o Profissional pede um recurso de exportação. */
export function RecursoProfissionalAviso({ recurso, logado }: { recurso: RecursoPago; logado: boolean }) {
  const location = useLocation();
  return (
    <div role="status" className="rounded-lg border border-cream-dark bg-cream/60 p-4 text-sm text-navy">
      <p className="font-medium">{RECURSO_ROTULO[recurso]} faz parte do plano Profissional, R$ 49 por mês.</p>
      <p className="mt-1 max-w-[60ch] text-navy/75">
        O resultado na tela continua livre. O teste de 7 dias do Profissional começa na primeira Análise, Diagnóstico ou
        Petição, sem cartão.
      </p>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        <Link to="/planos" className="font-medium underline underline-offset-4" onClick={() => track("planos_aberto", { origem: recurso })}>
          Ver planos
        </Link>
        {!logado && (
          <Link
            to="/auth?mode=signup"
            state={{ redirectTo: location.pathname + location.search }}
            className="underline underline-offset-4"
            onClick={() => setSignupOrigem("export_gate", recurso)}
          >
            Criar conta
          </Link>
        )}
      </p>
    </div>
  );
}
