import { cleanDocumentText } from "./documentText";
import { contactLine, hasLetterhead, type PetitionBranding } from "./petitionBranding";
import { BLOCOS, NOTA_COMUNICADO, linhaProcesso, saudacao, type ComunicadoDados } from "./resumoCliente";

/**
 * PDF do comunicado. O timbre (logo e dados do escritório) só existe em
 * `branding` no plano Escritório; sem ele o documento sai com cabeçalho simples.
 * A marca da plataforma não entra: o documento é do escritório.
 */
export async function buildResumoPDF(d: ComunicadoDados, branding: PetitionBranding, data = new Date()) {
  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const mL = 25, mR = 25, mB = 22;
  const largura = W - mL - mR;
  const t = (s: string) => cleanDocumentText(s);
  const dataStr = data.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });

  const logo = branding.logo;
  let logoW = 0, logoH = 0;
  if (logo) {
    const escala = Math.min(28 / logo.width, 16 / logo.height);
    logoW = logo.width * escala;
    logoH = logo.height * escala;
  }
  const contato = contactLine(branding);
  const timbre = hasLetterhead(branding);
  const topo = 14;
  const textoX = mL + (logoW ? logoW + 4 : 0);
  const regua = timbre ? Math.max(topo + logoH, topo + (branding.officeName ? 4.5 : 0) + (contato ? 3.5 : 0), 20) + 3 : 20;
  const mT = regua + 12;

  const moldura = () => {
    if (timbre) {
      if (logo) {
        try { doc.addImage(logo.dataUrl, logo.format, mL, topo, logoW, logoH); } catch (e) { console.warn("Logo indisponível no PDF.", e); }
      }
      let ty = topo + 4;
      if (branding.officeName) {
        doc.setFont("times", "bold"); doc.setFontSize(11);
        doc.text(t(branding.officeName), textoX, ty);
        ty += 4;
      }
      if (contato) {
        doc.setFont("times", "normal"); doc.setFontSize(8);
        doc.text(t(contato), textoX, ty, { maxWidth: W - mR - textoX });
      }
    }
    doc.setDrawColor(150); doc.line(mL, regua, W - mR, regua);
    doc.setFont("times", "italic"); doc.setFontSize(7.5); doc.setTextColor(90);
    doc.text(doc.splitTextToSize(NOTA_COMUNICADO, largura), W / 2, H - 10, { align: "center" });
    doc.setTextColor(0);
  };

  moldura();
  let y = mT;
  const espaco = (n: number) => { if (y + n > H - mB) { doc.addPage(); moldura(); y = mT; } };
  const paragrafo = (texto: string, estilo: "normal" | "bold" = "normal", tamanho = 12, passo = 6) => {
    doc.setFont("times", estilo); doc.setFontSize(tamanho);
    for (const bloco of t(texto).split("\n")) {
      for (const linha of doc.splitTextToSize(bloco || " ", largura)) { espaco(passo); doc.text(linha, mL, y); y += passo; }
    }
  };

  paragrafo("Comunicado de andamento", "bold", 16, 8);
  doc.setFont("times", "normal"); doc.setFontSize(10); doc.setTextColor(90);
  doc.text(dataStr, mL, y); doc.setTextColor(0);
  y += 10;

  paragrafo(saudacao(d.cliente));
  y += 2;
  paragrafo(linhaProcesso(d.processo));
  y += 5;

  for (const b of BLOCOS) {
    const corpo = d.blocos[b.chave]?.trim();
    if (!corpo) continue;
    espaco(14);
    paragrafo(b.titulo, "bold", 12, 6.5);
    paragrafo(corpo);
    y += 5;
  }

  const ass = (d.assinatura ?? []).filter(Boolean);
  if (ass.length) {
    espaco(10 + ass.length * 6);
    y += 6;
    ass.forEach((linha, i) => paragrafo(linha, i === 0 ? "bold" : "normal"));
  }
  return doc;
}
