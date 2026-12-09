export interface ItemPosicionado {
  item: string;
  motivo: string;
}

export interface Esclarecimento {
  item_original: string;
  esclarecimento: string;
}

export type TipoDocumento = "sentenca" | "peticao_inicial" | "decisao_interlocutoria" | "contestacao" | "recurso" | "acordao" | "contrato" | "outro";

export interface LegalAnalysis {
  tipo_de_causa: string;
  /** Natureza do documento (art. 203 do CPC). Ausente em análises antigas. */
  tipo_documento?: TipoDocumento;
  resumo: string;
  pontos_fracos?: string[];
  fundamentacao_sugerida?: Array<{ lei: string; artigos: string[] }>;
  legislacao_aplicavel: Array<{ lei: string; artigos: string[] }>;
  riscos_processuais?: string[];
  jurisdicao_competente: string;
  direcionamentos: string[];
  portais_relevantes: Array<{ nome: string; url: string }>;
  complexidade: "simples" | "moderado" | "complexo";
  urgencia: boolean;
  /** Campo legado: análises antigas do histórico ainda podem tê-lo. Não é mais gerado nem exibido. */
  prazo_estimado?: string;
  itens_resolvidos?: ItemPosicionado[];
  itens_mantidos?: ItemPosicionado[];
}


export interface AnalysisRecord {
  id: string;
  user_id: string;
  input_text: string;
  file_name: string | null;
  result: LegalAnalysis;
  created_at: string;
}

export interface PetitionFormData {
  autor?: string;
  reu?: string;
  fatos: string;
  pedidos: string;
  fundamentacao?: string;
  tipo_acao?: string;
  vara_juizo?: string;
}

export interface PetitionRecord {
  id: string;
  user_id: string;
  petition_type: string;
  form_data: PetitionFormData;
  generated_text: string;
  created_at: string;
}
