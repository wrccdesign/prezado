import { AlertTriangle } from "lucide-react";
import { useUserProfile } from "@/contexts/UserProfileContext";

export function LegalDisclaimer() {
  const { isLawyer, loading } = useUserProfile();

  // Don't show disclaimer for lawyers
  if (loading || isLawyer) {
    return null;
  }

  return (
    <div className="border-b border-gold/20 bg-gold/10 py-2">
      <div className="container flex max-w-[1120px] items-start gap-2 px-4 text-sm text-foreground sm:px-6">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <p>
          <span className="font-medium">Aviso:</span> As informações fornecidas são orientativas e não substituem
          consulta jurídica profissional. Consulte um advogado para seu caso específico.
        </p>
      </div>
    </div>
  );
}
