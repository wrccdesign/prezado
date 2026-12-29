import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Copy, Plus, FileText, FileDown } from "lucide-react";
import jsPDF from "jspdf";
import { Document, Packer, Paragraph, TextRun, AlignmentType, Header, Footer, ImageRun } from "docx";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { useUserProfile } from "@/contexts/UserProfileContext";

import {
  loadPetitionBranding,
  contactLine,
  signatureLines,
  hasLetterhead,
  type PetitionBranding,
} from "@/lib/petitionBranding";
import { TRANSPARENCY_NOTE } from "@/lib/exportDocument";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { CitationCheck, type CitationReport } from "@/components/CitationCheck";
import { ReviewBlock, type OutputReview } from "@/components/ReviewBlock";
import { cleanPetitionText, cleanDocumentText } from "@/lib/documentText";

const EMPTY_BRANDING: PetitionBranding = {
  fullName: null, oabNumber: null, oabState: null, officeName: null,
  officeAddress: null, officePhone: null, officeEmail: null, logo: null,
};


interface PetitionResultProps {
  text: string;
  petitionType: string;
  onNewPetition: () => void;
  citationReport?: CitationReport | null;
  review?: OutputReview | null;
  /** Texto controlado pelo pai, para manter as duas telas da tela dividida iguais. */
  value?: string;
  onValueChange?: (v: string) => void;
  onCursorChange?: (pos: number) => void;
  /** Nota de transparência controlada pelo pai na tela dividida. */
  includeTransparencyNote?: boolean;
  onIncludeTransparencyNoteChange?: (v: boolean) => void;
}

type LineType = "header" | "section-title" | "party" | "body" | "closing" | "empty";

interface ParsedLine {
  text: string;
  type: LineType;
}

const SECTION_TITLE_REGEX = /^(I+[\s.\-–—]+)?\s*((D[OAE]S?)\s+.{3,})$/i;
const HEADER_KEYWORDS = [
  "EXCELENTÍSSIM", "EXMO", "MERITÍSSIM", "JUÍZO", "TRIBUNAL", "VARA",
  "AO JUÍZO", "À VARA", "AO TRIBUNAL", "COMARCA"
];
const PARTY_KEYWORDS = ["AUTOR", "REQUERENTE", "RECLAMANTE", "RÉU", "REQUERIDO", "RECLAMADO", "IMPETRANTE", "IMPETRADO"];
const CLOSING_KEYWORDS = ["NESTES TERMOS", "PEDE DEFERIMENTO", "TERMOS EM QUE", "P. DEFERIMENTO", "RESPEITOSAMENTE"];

function classifyLine(line: string, index: number, totalLines: number, prevTypes: LineType[]): LineType {
  const trimmed = line.trim();
  if (!trimmed) return "empty";
  const upper = trimmed.toUpperCase();
  if (index < 8 && HEADER_KEYWORDS.some(k => upper.includes(k))) return "header";
  if (SECTION_TITLE_REGEX.test(trimmed) && trimmed === trimmed.toUpperCase() && trimmed.length < 80) return "section-title";
  const sectionPatterns = [/^(DOS?\s+FATOS|DA\s+FUNDAMENTA|DO\s+DIREITO|DOS?\s+PEDIDOS|DA\s+TUTELA|DO\s+VALOR|DA\s+CAUSA|DAS?\s+PROVAS|DA\s+COMPET|PRELIMINAR)/i];
  if (sectionPatterns.some(p => p.test(trimmed)) && trimmed.length < 80) return "section-title";
  if (PARTY_KEYWORDS.some(k => upper.includes(k)) && index < 20) return "party";
  if (index > totalLines - 15 && CLOSING_KEYWORDS.some(k => upper.includes(k))) return "closing";
  if (index > totalLines - 12 && prevTypes.length > 0 && prevTypes[prevTypes.length - 1] === "closing") return "closing";
  return "body";
}

function parsePetitionLines(text: string): ParsedLine[] {
  const lines = text.split("\n");
  const result: ParsedLine[] = [];
  const prevTypes: LineType[] = [];
  for (let i = 0; i < lines.length; i++) {
    const type = classifyLine(lines[i], i, lines.length, prevTypes);
    result.push({ text: lines[i], type });
    prevTypes.push(type);
  }
  return result;
}

function sanitizeFilename(str: string) {
  return str.replace(/[^a-zA-Z0-9À-ÿ]/g, "_").replace(/_+/g, "_");
}

function getDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getFormattedDate() {
  return new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function brandingNoticeText(
  branding: PetitionBranding,
  isEscritorio: boolean,
  isPro: boolean,
  isLawyer: boolean,
): { message: string; hasLink: boolean } | null {
  if (isEscritorio) {
    if (hasLetterhead(branding)) {
      return { message: "O PDF e o DOCX sairão com o timbre do seu escritório.", hasLink: false };
    }
    return {
      message: isLawyer
        ? "Adicione o timbre do escritório em Meu painel para ele aparecer no PDF e no DOCX."
        : "Adicione o timbre em Minha conta para ele aparecer no PDF e no DOCX.",
      hasLink: true,
    };
  }
  // Assinatura com nome e OAB só faz sentido para quem é advogado.
  if (isPro && isLawyer) {
    if (branding.fullName && branding.oabNumber && branding.oabState) {
      return { message: "A petição sairá assinada com seu nome e OAB.", hasLink: false };
    }
    return {
      message: "Adicione seu nome e OAB em Meu painel para constarem na assinatura.",
      hasLink: true,
    };
  }
  return null;
}


export function PetitionResult({
  text, petitionType, onNewPetition, citationReport, review, value, onValueChange, onCursorChange,
  includeTransparencyNote, onIncludeTransparencyNoteChange,
}: PetitionResultProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const sub = useSubscription();
  const { isAdmin } = useIsAdmin();
  // Admin tem acesso total: assinatura e timbre como no Escritório.
  const isPro = sub.isPro || isAdmin;
  const isEscritorio = sub.isEscritorio || isAdmin;
  const { isLawyer } = useUserProfile();

  const [localText, setLocalText] = useState(() => cleanPetitionText(text));
  const editedText = value ?? localText;
  const setEditedText = (v: string) => (onValueChange ? onValueChange(v) : setLocalText(v));
  const [localWithNote, setLocalWithNote] = useState(false);
  const withNote = includeTransparencyNote ?? localWithNote;
  const setWithNote = (v: boolean) => (onIncludeTransparencyNoteChange ? onIncludeTransparencyNoteChange(v) : setLocalWithNote(v));
  const [branding, setBranding] = useState<PetitionBranding>(EMPTY_BRANDING);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Assinatura com nome/OAB a partir do Profissional; timbre completo (logo e
  // dados do escritório) apenas no Escritório.
  useEffect(() => {
    let cancelled = false;
    if (!user || !isPro) {
      setBranding(EMPTY_BRANDING);
      return;
    }
    loadPetitionBranding(user.id, isEscritorio).then((b) => {
      if (!cancelled) setBranding(b);
    });
    return () => { cancelled = true; };
  }, [user, isPro, isEscritorio]);

  const notice = brandingNoticeText(branding, isEscritorio, isPro, isLawyer);
  const noticeHref = isLawyer ? "/painel-advogado" : "/conta";


  const baseFilename = `Peticao_${sanitizeFilename(petitionType)}_${getDateString()}`;


  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editedText);
      toast({ title: "Copiado!", description: "Petição copiada para a área de transferência." });
    } catch {
      toast({ title: "Erro ao copiar", variant: "destructive" });
    }
  };

  const handleDownloadPDF = () => {
    const parsed = parsePetitionLines(cleanPetitionText(editedText));
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const mLeft = 30, mRight = 20, mBottom = 20;
    const usableWidth = pageWidth - mLeft - mRight;
    const bodyIndent = 12.5;
    const dateStr = getFormattedDate();
    // A marca da plataforma não entra no documento: ele é do advogado e vai a
    // protocolo. O aviso de revisão permanece.
    const warningText = "Documento deve ser revisado por advogado habilitado";

    // Timbre: logo redimensionado pela proporção natural, nunca achatado.
    const logo = branding.logo;
    const LOGO_MAX_W = 28, LOGO_MAX_H = 16;
    let logoW = 0, logoH = 0;
    if (logo) {
      const scale = Math.min(LOGO_MAX_W / logo.width, LOGO_MAX_H / logo.height);
      logoW = logo.width * scale;
      logoH = logo.height * scale;
    }
    const contact = contactLine(branding);
    const letterhead = hasLetterhead(branding);
    const headerTop = 12;
    const textX = mLeft + (logoW ? logoW + 4 : 0);
    let textBottom = headerTop;
    if (branding.officeName) textBottom += 4.5;
    if (contact) textBottom += 3.5;
    const ruleY = Math.max(headerTop + logoH, textBottom, 18) + 2;
    const mTop = Math.max(30, ruleY + 8);

    const addPageHeaderFooter = (d: jsPDF) => {
      if (letterhead) {
        if (logo) {
          try {
            d.addImage(logo.dataUrl, logo.format, mLeft, headerTop, logoW, logoH);
          } catch (err) {
            // C2: falha de imagem nunca derruba o download.
            console.warn("Não foi possível desenhar o logo no PDF.", err);
          }
        }
        let ty = headerTop + 4;
        if (branding.officeName) {
          d.setFont("times", "bold"); d.setFontSize(11);
          d.text(branding.officeName, textX, ty);
          ty += 4;
        }
        if (contact) {
          d.setFont("times", "normal"); d.setFontSize(8);
          d.text(contact, textX, ty, { maxWidth: pageWidth - mRight - textX - 22 });
        }
      }
      d.setFont("times", "normal"); d.setFontSize(9);
      d.text(dateStr, pageWidth - mRight, headerTop + 3, { align: "right" });
      d.setDrawColor(150); d.line(mLeft, ruleY, pageWidth - mRight, ruleY);
      d.setFontSize(7); d.setFont("times", "italic");
      d.text(warningText, pageWidth / 2, pageHeight - 8, { align: "center" });
    };



    addPageHeaderFooter(doc);
    let y = mTop;

    const checkPage = (needed: number) => {
      if (y + needed > pageHeight - mBottom - 12) { doc.addPage(); addPageHeaderFooter(doc); y = mTop; }
    };

    const closingStart = parsed.findIndex((line) => line.type === "closing");
    // Reserve the entire closing block plus the added signature before printing
    // its first line, rather than moving only the signature to the next page.
    const signature = signatureLines(branding).map(cleanDocumentText);
    doc.setFont("times", "normal"); doc.setFontSize(12);
    const closingHeight = closingStart < 0 ? 0 : parsed.slice(closingStart).reduce((height, line) => {
      const width = line.type === "body" ? usableWidth - bodyIndent : usableWidth;
      return height + (line.type === "empty" ? 4 : doc.splitTextToSize(line.text.trim(), width).length * 6);
    }, 0) + 16 + signature.length * 6;

    for (const [index, line] of parsed.entries()) {
      if (index === closingStart) checkPage(closingHeight);
      const trimmed = line.text.trim();
      if (line.type === "empty") { y += 4; continue; }
      if (line.type === "header") {
        doc.setFont("times", "bold"); doc.setFontSize(13);
        const wrapped = doc.splitTextToSize(trimmed, usableWidth);
        for (const wl of wrapped) { checkPage(6); doc.text(wl, pageWidth / 2, y, { align: "center" }); y += 6; }
        continue;
      }
      if (line.type === "section-title") {
        y += 4; doc.setFont("times", "bold"); doc.setFontSize(12); checkPage(8);
        doc.text(trimmed.toUpperCase(), pageWidth / 2, y, { align: "center" }); y += 8; continue;
      }
      if (line.type === "party") {
        doc.setFont("times", "bold"); doc.setFontSize(12);
        const wrapped = doc.splitTextToSize(trimmed, usableWidth);
        for (const wl of wrapped) { checkPage(6); doc.text(wl, mLeft, y); y += 6; }
        continue;
      }
      if (line.type === "closing") {
        doc.setFont("times", "normal"); doc.setFontSize(12);
        for (const wl of doc.splitTextToSize(trimmed, usableWidth)) {
          checkPage(6); doc.text(wl, pageWidth - mRight, y, { align: "right" }); y += 6;
        }
        continue;
      }
      doc.setFont("times", "normal"); doc.setFontSize(12);
      const bodyWidth = usableWidth - bodyIndent;
      const wrapped = doc.splitTextToSize(trimmed, bodyWidth);
      for (let wi = 0; wi < wrapped.length; wi++) {
        checkPage(6);
        const xPos = wi === 0 ? mLeft + bodyIndent : mLeft;
        const lineWidth = wi === 0 ? bodyWidth : usableWidth;
        doc.text(wrapped[wi], xPos, y, { maxWidth: lineWidth, align: wi === 0 ? "left" : "justify" }); y += 6;
      }
    }

    checkPage(16 + signature.length * 6); y += 10;
    doc.setFont("times", "normal"); doc.setFontSize(12);
    doc.text("___________________________________________", pageWidth / 2, y, { align: "center" }); y += 6;
    for (const sig of signature) {
      checkPage(6);
      doc.text(sig, pageWidth / 2, y, { align: "center" }); y += 5.5;
    }

    if (withNote) {
      y += 8;
      doc.setFont("times", "italic"); doc.setFontSize(9);
      for (const nl of doc.splitTextToSize(TRANSPARENCY_NOTE, usableWidth)) {
        checkPage(5); doc.text(nl, mLeft, y); y += 4.5;
      }
    }


    doc.save(`${baseFilename}.pdf`);
    toast({ title: "Documento baixado com sucesso!" });
  };

  const handleDownloadDocx = async () => {
    const parsed = parsePetitionLines(cleanPetitionText(editedText));
    const docParagraphs: Paragraph[] = [];

    for (const line of parsed) {
      const trimmed = line.text.trim();
      if (line.type === "empty") { docParagraphs.push(new Paragraph({ children: [], spacing: { after: 120 } })); continue; }
      if (line.type === "header") {
        docParagraphs.push(new Paragraph({ children: [new TextRun({ text: trimmed, font: "Times New Roman", size: 26, bold: true })], alignment: AlignmentType.CENTER, spacing: { line: 360, after: 60 } }));
        continue;
      }
      if (line.type === "section-title") {
        docParagraphs.push(new Paragraph({ children: [new TextRun({ text: trimmed.toUpperCase(), font: "Times New Roman", size: 24, bold: true })], alignment: AlignmentType.CENTER, spacing: { line: 360, before: 240, after: 120 } }));
        continue;
      }
      if (line.type === "party") {
        docParagraphs.push(new Paragraph({ children: [new TextRun({ text: trimmed, font: "Times New Roman", size: 24, bold: true })], alignment: AlignmentType.JUSTIFIED, spacing: { line: 360 }, indent: { firstLine: 709 } }));
        continue;
      }
      if (line.type === "closing") {
        docParagraphs.push(new Paragraph({ children: [new TextRun({ text: trimmed, font: "Times New Roman", size: 24 })], alignment: AlignmentType.RIGHT, keepNext: true, keepLines: true, spacing: { line: 360 } }));
        continue;
      }
      docParagraphs.push(new Paragraph({ children: [new TextRun({ text: trimmed, font: "Times New Roman", size: 24 })], alignment: AlignmentType.JUSTIFIED, spacing: { line: 360 }, indent: { firstLine: 709 } }));
    }

    docParagraphs.push(new Paragraph({ children: [], keepNext: true, spacing: { before: 400 } }));
    docParagraphs.push(new Paragraph({ children: [new TextRun({ text: "___________________________________________", font: "Times New Roman", size: 24 })], keepNext: true, alignment: AlignmentType.CENTER }));
    for (const sig of signatureLines(branding)) {
      docParagraphs.push(new Paragraph({
        children: [new TextRun({ text: sig, font: "Times New Roman", size: 24 })],
        alignment: AlignmentType.CENTER, spacing: { after: 80 },
      }));
    }
    if (withNote) {
      docParagraphs.push(new Paragraph({
        children: [new TextRun({ text: TRANSPARENCY_NOTE, font: "Times New Roman", size: 18, italics: true })],
        alignment: AlignmentType.JUSTIFIED, spacing: { before: 360 },
      }));
    }

    // Cabeçalho do DOCX: o `Header` do docx já se repete em todas as páginas.
    const headerChildren: Paragraph[] = [];
    const contact = contactLine(branding);
    if (hasLetterhead(branding)) {
      const logo = branding.logo;
      if (logo) {
        try {
          const MAX_W = 110, MAX_H = 62;
          const scale = Math.min(MAX_W / logo.width, MAX_H / logo.height);
          headerChildren.push(new Paragraph({
            children: [new ImageRun({
              type: logo.format === "PNG" ? "png" : "jpg",
              data: logo.dataUrl.split(",")[1],
              transformation: { width: Math.round(logo.width * scale), height: Math.round(logo.height * scale) },
            })],
            alignment: AlignmentType.LEFT,
          }));
        } catch (err) {
          // C2: sem logo, o cabeçalho segue em texto e o download continua.
          console.warn("Não foi possível inserir o logo no DOCX.", err);
        }
      }
      if (branding.officeName) {
        headerChildren.push(new Paragraph({
          children: [new TextRun({ text: branding.officeName, font: "Times New Roman", size: 22, bold: true })],
          alignment: AlignmentType.LEFT,
        }));
      }
      if (contact) {
        headerChildren.push(new Paragraph({
          children: [new TextRun({ text: contact, font: "Times New Roman", size: 16 })],
          alignment: AlignmentType.LEFT,
        }));
      }
    }
    headerChildren.push(new Paragraph({
      children: [new TextRun({ text: getFormattedDate(), font: "Times New Roman", size: 18 })],
      alignment: AlignmentType.RIGHT,
    }));

    const docFile = new Document({
      sections: [{
        properties: { page: { margin: { top: 1701, left: 1701, bottom: 1134, right: 1134 } } },
        headers: { default: new Header({ children: headerChildren }) },
        footers: {
          default: new Footer({
            children: [new Paragraph({
              children: [new TextRun({
                text: "Documento deve ser revisado por advogado habilitado",
                font: "Times New Roman", size: 16, italics: true,
              })],
              alignment: AlignmentType.CENTER,
            })],
          }),
        },
        children: docParagraphs,
      }],
    });


    const blob = await Packer.toBlob(docFile);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseFilename}.docx`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Documento baixado com sucesso!" });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-foreground">Petição Gerada</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="mr-1.5 h-4 w-4" />
            Copiar
          </Button>
          <Button size="sm" onClick={onNewPetition}>
            <Plus className="mr-1.5 h-4 w-4" />
            Nova Petição
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-muted-foreground">
            Edite o texto abaixo conforme necessário
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            ref={textareaRef}
            aria-label="Texto da petição"
            value={editedText}
            onChange={(e) => { setEditedText(e.target.value); onCursorChange?.(e.target.selectionStart); }}
            onSelect={(e) => onCursorChange?.(e.currentTarget.selectionStart)}
            className="w-full min-h-[600px] resize-y rounded-md border border-input bg-background px-4 py-3 text-base leading-[1.65] font-sans focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ whiteSpace: "pre-wrap" }}
          />
          {notice && (
            <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
              {notice.message}{" "}
              {notice.hasLink && (
                <Link to={noticeHref} className="underline hover:text-foreground">
                  {isLawyer ? "Meu painel." : "Minha conta."}
                </Link>

              )}
            </p>
          )}
<label className="flex items-start gap-2 text-[0.9375rem] leading-relaxed text-muted-foreground cursor-pointer">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-primary" checked={withNote} onChange={(e) => setWithNote(e.target.checked)} />
            Incluir nota de transparência sobre uso de IA, conferência de fontes oficiais e revisão humana
          </label>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleDownloadPDF} variant="outline" size="lg">
              <FileText className="mr-2 h-5 w-5" />
              Baixar PDF
            </Button>
            <Button onClick={handleDownloadDocx} variant="outline" size="lg">
              <FileDown className="mr-2 h-5 w-5" />
              Baixar DOCX
            </Button>
          </div>
          <CitationCheck report={citationReport} />
          <ReviewBlock review={review} />
        </CardContent>
      </Card>
    </div>
  );
}
