import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { podeUsarRecursoPago } from "@/lib/planoRecursos";
import { AVISO_PARAGRAFO } from "@/lib/paragrafoInicial";
import { exportToDOCX, exportToPDF, slugify, type ExportOptions, type ExportSection } from "@/lib/exportDocument";
import { RecursoProfissionalAviso } from "@/components/RecursoProfissionalAviso";
import { track } from "@/lib/track";

interface Props {
  /** Gera o texto somente a partir do último cálculo concluído. */
  gerarTexto: () => string;
  memoria: ExportSection[];
  exportOptions?: ExportOptions;
  calculadora: string;
  descricao: string;
  nomeArquivo: string;
  titulo?: string;
  tituloDocumento?: string;
  aviso?: string;
}

/** Parágrafo pronto para a inicial ou para a petição, com a memória anexa. Recurso do Profissional. */
export function ParagrafoInicial({
  gerarTexto, memoria, exportOptions, calculadora, descricao, nomeArquivo,
  titulo: tituloProp, tituloDocumento, aviso: avisoProp,
}: Props) {
  const titulo = tituloProp ?? "Parágrafo para a inicial";
  const { user } = useAuth();
  const { planId, isLoading } = useSubscription();
  const carregando = !!user && isLoading;
  const liberado = podeUsarRecursoPago(planId);
  const [texto, setTexto] = useState<string | null>(null);
  const [aviso, setAviso] = useState(false);

  const gerar = () => {
    if (!liberado) {
      setAviso(true);
      track("paragrafo_gate_shown", { calculadora, logado: !!user });
      return;
    }
    setTexto(gerarTexto());
    track("paragrafo_gerar", { calculadora, plano: planId });
  };
  const copiar = async () => {
    if (!texto) return;
    try {
      await navigator.clipboard.writeText(texto);
      toast({ title: "Parágrafo copiado" });
      track("paragrafo_copiar", { calculadora });
    } catch {
      toast({ title: "Não foi possível copiar", description: "Selecione o texto e copie manualmente.", variant: "destructive" });
    }
  };
  const exportar = (formato: "pdf" | "docx") => {
    if (!texto) return;
    const tituloDocumentoFinal = tituloDocumento ?? `${titulo} e memória de cálculo`;
    const sections: ExportSection[] = [{ heading: titulo, body: texto }, ...memoria];
    const arquivo = slugify(nomeArquivo);
    if (formato === "pdf") void exportToPDF(tituloDocumentoFinal, sections, `${arquivo}.pdf`, exportOptions);
    else void exportToDOCX(tituloDocumentoFinal, sections, `${arquivo}.docx`, exportOptions);
    track("relatorio_exportar", { origem: "paragrafo_inicial", calculadora, formato, plano: planId });
  };

  return (
    <section className="space-y-3 rounded-lg border border-cream-dark bg-white p-4 sm:p-5" aria-labelledby={`paragrafo-${calculadora}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`paragrafo-${calculadora}`} className="text-h3 text-navy">{titulo}</h3>
        {!liberado && !carregando && <span className="text-note text-navy/80">Plano Profissional</span>}
      </div>
      <p className="max-w-[60ch] text-sm text-navy/80">{descricao}</p>
      {texto === null ? (
        <Button variant="outline" size="sm" disabled={carregando} onClick={gerar}>Gerar {titulo.toLowerCase()}</Button>
      ) : (
        <div className="space-y-3">
          <Label htmlFor={`paragrafo-texto-${calculadora}`}>Texto, editável antes de copiar ou exportar</Label>
          <Textarea id={`paragrafo-texto-${calculadora}`} className="min-h-56 font-serif text-base leading-relaxed" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <p className="text-note text-navy/80">{avisoProp ?? AVISO_PARAGRAFO}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={copiar} disabled={!texto.trim()}>Copiar parágrafo</Button>
            <Button variant="outline" size="sm" onClick={() => exportar("docx")} disabled={!texto.trim()}>Exportar Word com a memória</Button>
            <Button variant="outline" size="sm" onClick={() => exportar("pdf")} disabled={!texto.trim()}>Exportar PDF com a memória</Button>
          </div>
        </div>
      )}
      {aviso && !liberado && <RecursoProfissionalAviso recurso="paragrafo_inicial" logado={!!user} />}
    </section>
  );
}
