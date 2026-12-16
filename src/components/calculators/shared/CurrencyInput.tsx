import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { formatCents, numberToCents, parseValorBR } from "@/lib/currency";

interface CurrencyInputProps {
  id?: string;
  /** Dígitos (centavos), estado controlado pelo componente pai. */
  value: string;
  onChange: (cents: string) => void;
  placeholder?: string;
  className?: string;
  "aria-label"?: string;
  /** Avisado quando o usuário digita sinal de menos; volta a false ao limpar o campo. */
  onNegativeChange?: (negativo: boolean) => void;
}

/** Converte o texto digitado em centavos: "50000" vale 50.000,00 e "1.500,50" vale 1.500,50. */
export function textoParaCentavos(texto: string): string {
  const valor = parseValorBR(texto.replace(/[^\d.,]/g, ""));
  return Number.isFinite(valor) && valor > 0 ? numberToCents(valor) : "";
}

/**
 * Campo de moeda brasileira: o valor é lido como foi digitado, em reais,
 * e os centavos só existem quando há vírgula. Ao sair do campo, exibe com separadores.
 * Alvo de toque de 44px (h-11) e teclado numérico no mobile.
 */
export function CurrencyInput({
  id,
  value,
  onChange,
  placeholder = "0,00",
  className,
  onNegativeChange,
  ...rest
}: CurrencyInputProps) {
  const [negativo, setNegativo] = useState(false);
  const [texto, setTexto] = useState(formatCents(value));
  const [editando, setEditando] = useState(false);

  // Fora da edição, o campo acompanha o valor guardado (link de conferência, limpar, sair do campo).
  useEffect(() => {
    if (!editando) setTexto(formatCents(value));
  }, [value, editando]);

  return (
    <>
    <Input
      id={id}
      aria-invalid={negativo || undefined}
      inputMode="decimal"
      className={`h-11 ${className ?? ""}`}
      placeholder={placeholder}
      value={texto}
      onFocus={() => setEditando(true)}
      onBlur={() => setEditando(false)}
      onChange={e => {
        const bruto = e.target.value;
        const limpo = bruto.replace(/[^\d.,]/g, "");
        let neg = negativo;
        if (bruto.includes("-")) neg = true;
        if (!limpo && !bruto.includes("-")) neg = false;
        if (neg !== negativo) { setNegativo(neg); onNegativeChange?.(neg); }
        setEditando(true);
        setTexto(limpo);
        onChange(textoParaCentavos(limpo));
      }}
      {...rest}
    />
    {negativo && <p role="alert" className="text-note text-destructive">Valor negativo não é aceito. Apague o campo e informe um valor positivo.</p>}
    </>
  );
}
