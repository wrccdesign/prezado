import { supabase } from "@/integrations/supabase/client";
import type { StjAcordao, StjOrgao } from "./stjAcordaos";

export interface StjLista { selo: string; total: number; pagina: number; por_pagina: number; itens: StjAcordao[] }

export async function buscarAcordaosStj(p: { consulta?: string; orgao?: StjOrgao; pagina?: number; por_pagina?: number }): Promise<StjLista> {
  const body = { ...(p.consulta?.trim() ? { consulta: p.consulta.trim().slice(0, 200) } : {}), ...(p.orgao ? { orgao: p.orgao } : {}), pagina: p.pagina ?? 1, por_pagina: p.por_pagina ?? 10 };
  const { data, error } = await supabase.functions.invoke("stj-publico", { body });
  if (error || !Array.isArray(data?.itens)) throw new Error("A consulta aos acórdãos do STJ está indisponível. Tente novamente.");
  return data as StjLista;
}

/** Devolve null quando o acórdão não existe ou está retido para conferência de dados pessoais. */
export async function abrirAcordaoStj(id: string): Promise<StjAcordao | null> {
  const { data, error, response } = await supabase.functions.invoke("stj-publico", { body: { id } });
  if (response?.status === 404) return null;
  if (error || !data?.acordao) throw new Error("A consulta aos acórdãos do STJ está indisponível. Tente novamente.");
  return data.acordao as StjAcordao;
}
