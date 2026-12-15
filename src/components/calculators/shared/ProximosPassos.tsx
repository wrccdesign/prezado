import type { ReactNode } from "react";

/** Título comum das ações que vêm depois de um resultado: baixar, explicar, usar na petição. */
export function ProximosPassosTitulo({ className = "" }: { className?: string }) {
  return <h3 className={`text-h3 text-navy ${className}`}>Próximos passos</h3>;
}

export function ProximosPassos({ children }: { children: ReactNode }) {
  return (
    <section className="space-y-3 border-t border-cream-dark pt-4">
      <ProximosPassosTitulo />
      {children}
    </section>
  );
}
