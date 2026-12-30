export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ai_model_prices: {
        Row: {
          created_at: string
          effective_from: string
          input_usd_per_mtok: number
          model: string
          notes: string | null
          output_usd_per_mtok: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_from?: string
          input_usd_per_mtok: number
          model: string
          notes?: string | null
          output_usd_per_mtok: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          effective_from?: string
          input_usd_per_mtok?: number
          model?: string
          notes?: string | null
          output_usd_per_mtok?: number
          updated_at?: string
        }
        Relationships: []
      }
      ai_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          cost_brl: number | null
          cost_usd: number | null
          created_at: string
          duration_ms: number | null
          environment: string
          error_status: number | null
          function_name: string
          id: string
          input_tokens: number
          model: string
          output_tokens: number
          reasoning_tokens: number
          success: boolean
          tier: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cost_brl?: number | null
          cost_usd?: number | null
          created_at?: string
          duration_ms?: number | null
          environment?: string
          error_status?: number | null
          function_name: string
          id?: string
          input_tokens?: number
          model: string
          output_tokens?: number
          reasoning_tokens?: number
          success?: boolean
          tier?: string | null
          user_id?: string | null
        }
        Update: {
          cost_brl?: number | null
          cost_usd?: number | null
          created_at?: string
          duration_ms?: number | null
          environment?: string
          error_status?: number | null
          function_name?: string
          id?: string
          input_tokens?: number
          model?: string
          output_tokens?: number
          reasoning_tokens?: number
          success?: boolean
          tier?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      analyses: {
        Row: {
          created_at: string
          file_name: string | null
          id: string
          input_text: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string | null
          id?: string
          input_text: string
          result?: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          file_name?: string | null
          id?: string
          input_text?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      anon_usage: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_hash: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      calculos: {
        Row: {
          created_at: string
          environment: string
          id: string
          inputs: NonNullable<Json>
          resultado: NonNullable<Json>
          tipo: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          environment?: string
          id?: string
          inputs?: NonNullable<Json>
          resultado?: NonNullable<Json>
          tipo: string
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          environment?: string
          id?: string
          inputs?: NonNullable<Json>
          resultado?: NonNullable<Json>
          tipo?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      case_checklists: {
        Row: {
          checked: string[]
          created_at: string
          items: string[]
          origin: string
          source_key: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked?: string[]
          created_at?: string
          items: string[]
          origin: string
          source_key: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          checked?: string[]
          created_at?: string
          items?: string[]
          origin?: string
          source_key?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          area_do_direito: string | null
          created_at: string
          id: string
          leis_citadas: string[] | null
          mensagem_resumo: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area_do_direito?: string | null
          created_at?: string
          id?: string
          leis_citadas?: string[] | null
          mensagem_resumo?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          area_do_direito?: string | null
          created_at?: string
          id?: string
          leis_citadas?: string[] | null
          mensagem_resumo?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          area: string | null
          contact: string | null
          created_at: string | null
          document: string | null
          email: string | null
          id: string
          name: string
          notes: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          contact?: string | null
          created_at?: string | null
          document?: string | null
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          area?: string | null
          contact?: string | null
          created_at?: string | null
          document?: string | null
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      cron_ingest_log: {
        Row: {
          executed_at: string | null
          id: string
          phase: number
          results: Json | null
          total_ingested: number | null
        }
        ComputedFields: never
        Insert: {
          executed_at?: string | null
          id?: string
          phase: number
          results?: Json | null
          total_ingested?: number | null
        }
        Update: {
          executed_at?: string | null
          id?: string
          phase?: number
          results?: Json | null
          total_ingested?: number | null
        }
        Relationships: []
      }
      custas_faixas: {
        Row: {
          aliquota_excedente: number | null
          id: string
          limite_inferior: number
          limite_superior: number | null
          ordem: number
          regra_id: string
          unidade_limite: string
          valor_qtd: number
        }
        ComputedFields: never
        Insert: {
          aliquota_excedente?: number | null
          id?: string
          limite_inferior?: number
          limite_superior?: number | null
          ordem: number
          regra_id: string
          unidade_limite?: string
          valor_qtd: number
        }
        Update: {
          aliquota_excedente?: number | null
          id?: string
          limite_inferior?: number
          limite_superior?: number | null
          ordem?: number
          regra_id?: string
          unidade_limite?: string
          valor_qtd?: number
        }
        Relationships: [
          {
            foreignKeyName: "custas_faixas_regra_id_fkey"
            columns: ["regra_id"]
            isOneToOne: false
            referencedRelation: "custas_regras"
            referencedColumns: ["id"]
          },
        ]
      }
      custas_regras: {
        Row: {
          aliquota: number | null
          base_calculo: string
          base_componentes: string[]
          codigo_receita: string | null
          componente: string
          componente_rotulo: string
          created_at: string
          fonte_normativa: string | null
          id: string
          modelo: string
          observacoes: string | null
          ordem: number
          piso_qtd: number | null
          teto_qtd: number | null
          tipo_ato: string
          tipo_guia: string
          tribunal: string
          uf: string
          unidade_fiscal: string
          url_emissao: string | null
          valor_fixo_qtd: number | null
          vigencia_fim: string | null
          vigencia_inicio: string
        }
        ComputedFields: never
        Insert: {
          aliquota?: number | null
          base_calculo: string
          base_componentes?: string[]
          codigo_receita?: string | null
          componente?: string
          componente_rotulo?: string
          created_at?: string
          fonte_normativa?: string | null
          id?: string
          modelo?: string
          observacoes?: string | null
          ordem?: number
          piso_qtd?: number | null
          teto_qtd?: number | null
          tipo_ato: string
          tipo_guia: string
          tribunal: string
          uf: string
          unidade_fiscal: string
          url_emissao?: string | null
          valor_fixo_qtd?: number | null
          vigencia_fim?: string | null
          vigencia_inicio: string
        }
        Update: {
          aliquota?: number | null
          base_calculo?: string
          base_componentes?: string[]
          codigo_receita?: string | null
          componente?: string
          componente_rotulo?: string
          created_at?: string
          fonte_normativa?: string | null
          id?: string
          modelo?: string
          observacoes?: string | null
          ordem?: number
          piso_qtd?: number | null
          teto_qtd?: number | null
          tipo_ato?: string
          tipo_guia?: string
          tribunal?: string
          uf?: string
          unidade_fiscal?: string
          url_emissao?: string | null
          valor_fixo_qtd?: number | null
          vigencia_fim?: string | null
          vigencia_inicio?: string
        }
        Relationships: []
      }
      custas_tribunais: {
        Row: {
          avisos: NonNullable<Json>
          criterio_unidade_fiscal: string
          isencoes: NonNullable<Json>
          litisconsorcio: Json | null
          status: string
          tribunal: string
          uf: string
          unidade_fiscal_codigo: string | null
        }
        ComputedFields: never
        Insert: {
          avisos?: NonNullable<Json>
          criterio_unidade_fiscal?: string
          isencoes?: NonNullable<Json>
          litisconsorcio?: Json | null
          status?: string
          tribunal: string
          uf: string
          unidade_fiscal_codigo?: string | null
        }
        Update: {
          avisos?: NonNullable<Json>
          criterio_unidade_fiscal?: string
          isencoes?: NonNullable<Json>
          litisconsorcio?: Json | null
          status?: string
          tribunal?: string
          uf?: string
          unidade_fiscal_codigo?: string | null
        }
        Relationships: []
      }
      decisions: {
        Row: {
          argumentos_principais: string[] | null
          autor_recorrente: string | null
          cached_at: string | null
          comarca: string | null
          comarca_pequena: boolean | null
          created_at: string | null
          data_decisao: string | null
          embedding: string | null
          ementa: string | null
          external_id: string | null
          full_text: string | null
          id: string
          instancia: string | null
          jurisprudencias_citadas: string[] | null
          legislacao_citada: string[] | null
          numero_processo: string | null
          orgao_julgador: string | null
          privacy_checked_at: string | null
          privacy_status: string
          ramos_direito: string[] | null
          relator: string | null
          resultado: string | null
          resultado_descricao: string | null
          resumo_ia: string | null
          reu_recorrido: string | null
          score_utilidade: number | null
          search_tsv: unknown
          source: string
          source_url: string | null
          temas_juridicos: string[] | null
          tipo_decisao: string | null
          tribunal: string | null
          uf: string | null
          updated_at: string | null
          upvotes: number | null
          vara: string | null
          verified: boolean | null
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          argumentos_principais?: string[] | null
          autor_recorrente?: string | null
          cached_at?: string | null
          comarca?: string | null
          comarca_pequena?: boolean | null
          created_at?: string | null
          data_decisao?: string | null
          embedding?: string | null
          ementa?: string | null
          external_id?: string | null
          full_text?: string | null
          id?: string
          instancia?: string | null
          jurisprudencias_citadas?: string[] | null
          legislacao_citada?: string[] | null
          numero_processo?: string | null
          orgao_julgador?: string | null
          privacy_checked_at?: string | null
          privacy_status?: string
          ramos_direito?: string[] | null
          relator?: string | null
          resultado?: string | null
          resultado_descricao?: string | null
          resumo_ia?: string | null
          reu_recorrido?: string | null
          score_utilidade?: number | null
          search_tsv?: never
          source?: string
          source_url?: string | null
          temas_juridicos?: string[] | null
          tipo_decisao?: string | null
          tribunal?: string | null
          uf?: string | null
          updated_at?: string | null
          upvotes?: number | null
          vara?: string | null
          verified?: boolean | null
          view_count?: number | null
        }
        Update: {
          argumentos_principais?: string[] | null
          autor_recorrente?: string | null
          cached_at?: string | null
          comarca?: string | null
          comarca_pequena?: boolean | null
          created_at?: string | null
          data_decisao?: string | null
          embedding?: string | null
          ementa?: string | null
          external_id?: string | null
          full_text?: string | null
          id?: string
          instancia?: string | null
          jurisprudencias_citadas?: string[] | null
          legislacao_citada?: string[] | null
          numero_processo?: string | null
          orgao_julgador?: string | null
          privacy_checked_at?: string | null
          privacy_status?: string
          ramos_direito?: string[] | null
          relator?: string | null
          resultado?: string | null
          resultado_descricao?: string | null
          resumo_ia?: string | null
          reu_recorrido?: string | null
          score_utilidade?: number | null
          search_tsv?: never
          source?: string
          source_url?: string | null
          temas_juridicos?: string[] | null
          tipo_decisao?: string | null
          tribunal?: string | null
          uf?: string | null
          updated_at?: string | null
          upvotes?: number | null
          vara?: string | null
          verified?: boolean | null
          view_count?: number | null
        }
        Relationships: []
      }
      editorial_references: {
        Row: {
          id: string
          norm_identifier: string
          provision: string
          quoted_text: string
          source_position: number
          source_sha256: string
          source_url: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          norm_identifier: string
          provision: string
          quoted_text: string
          source_position: number
          source_sha256: string
          source_url: string
          version_id: string
        }
        Update: {
          id?: string
          norm_identifier?: string
          provision?: string
          quoted_text?: string
          source_position?: number
          source_sha256?: string
          source_url?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "editorial_references_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "editorial_rule_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_review_decisions: {
        Row: {
          actor_user_id: string
          created_at: string
          decision: string
          declared_reviewer_name: string | null
          id: string
          justification: string
          reviewed_fingerprint: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          actor_user_id: string
          created_at?: string
          decision: string
          declared_reviewer_name?: string | null
          id?: string
          justification?: string
          reviewed_fingerprint: string
          version_id: string
        }
        Update: {
          actor_user_id?: string
          created_at?: string
          decision?: string
          declared_reviewer_name?: string | null
          id?: string
          justification?: string
          reviewed_fingerprint?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "editorial_review_decisions_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "editorial_rule_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_reviewers: {
        Row: {
          granted_at: string
          granted_by: string
          revoked_at: string | null
          revoked_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_by: string
          revoked_at?: string | null
          revoked_by?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string
          revoked_at?: string | null
          revoked_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      editorial_rule_versions: {
        Row: {
          affected_paths: NonNullable<Json>
          created_at: string
          created_by: string
          fingerprint: string
          id: string
          review_reason: string
          rule_id: string
          source_snapshot: NonNullable<Json>
          statement: string
          title: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          affected_paths: NonNullable<Json>
          created_at?: string
          created_by: string
          fingerprint: string
          id?: string
          review_reason: string
          rule_id: string
          source_snapshot: NonNullable<Json>
          statement: string
          title: string
          version_number: number
        }
        Update: {
          affected_paths?: NonNullable<Json>
          created_at?: string
          created_by?: string
          fingerprint?: string
          id?: string
          review_reason?: string
          rule_id?: string
          source_snapshot?: NonNullable<Json>
          statement?: string
          title?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "editorial_rule_versions_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "editorial_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_rules: {
        Row: {
          created_at: string
          created_by: string
          id: string
          rule_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          rule_key: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          rule_key?: string
        }
        Relationships: []
      }
      feriados: {
        Row: {
          codigo_ibge: string | null
          created_at: string
          data: string
          descricao: string
          fonte_normativa: string | null
          id: string
          tipo: string
          tribunal: string | null
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_ibge?: string | null
          created_at?: string
          data: string
          descricao: string
          fonte_normativa?: string | null
          id?: string
          tipo: string
          tribunal?: string | null
          uf?: string | null
        }
        Update: {
          codigo_ibge?: string | null
          created_at?: string
          data?: string
          descricao?: string
          fonte_normativa?: string | null
          id?: string
          tipo?: string
          tribunal?: string | null
          uf?: string | null
        }
        Relationships: []
      }
      ga4_purchases_enviados: {
        Row: {
          created_at: string
          enviado: boolean
          payment_id: string
          plano: string | null
          user_id: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enviado?: boolean
          payment_id: string
          plano?: string | null
          user_id?: string | null
          valor?: number | null
        }
        Update: {
          created_at?: string
          enviado?: boolean
          payment_id?: string
          plano?: string | null
          user_id?: string | null
          valor?: number | null
        }
        Relationships: []
      }
      indices_economicos: {
        Row: {
          codigo_indice: string
          codigo_sgs: number | null
          data_ref: string
          fator: number | null
          fonte: string
          id: string
          sincronizado_em: string
          valor_percentual: number
        }
        ComputedFields: never
        Insert: {
          codigo_indice: string
          codigo_sgs?: number | null
          data_ref: string
          fator?: number | null
          fonte?: string
          id?: string
          sincronizado_em?: string
          valor_percentual: number
        }
        Update: {
          codigo_indice?: string
          codigo_sgs?: number | null
          data_ref?: string
          fator?: number | null
          fonte?: string
          id?: string
          sincronizado_em?: string
          valor_percentual?: number
        }
        Relationships: []
      }
      institutional_access: {
        Row: {
          email: string
          expires_at: string
          granted_at: string
          id: string
          institution: string
          redeemed_at: string | null
          revoked_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          expires_at: string
          granted_at?: string
          id?: string
          institution: string
          redeemed_at?: string | null
          revoked_at?: string | null
          user_id?: string | null
        }
        Update: {
          email?: string
          expires_at?: string
          granted_at?: string
          id?: string
          institution?: string
          redeemed_at?: string | null
          revoked_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      legislacao_artigos: {
        Row: {
          caput: string
          dispositivos: NonNullable<Json>
          fonte_url: string
          id: string
          norma_codigo: string
          numero: string
          search_tsv: unknown
          secao: string
          status_vigencia: string
          texto: string
          texto_sha256: string
        }
        ComputedFields: never
        Insert: {
          caput: string
          dispositivos?: NonNullable<Json>
          fonte_url: string
          id?: string
          norma_codigo: string
          numero: string
          search_tsv?: never
          secao: string
          status_vigencia?: string
          texto: string
          texto_sha256: string
        }
        Update: {
          caput?: string
          dispositivos?: NonNullable<Json>
          fonte_url?: string
          id?: string
          norma_codigo?: string
          numero?: string
          search_tsv?: never
          secao?: string
          status_vigencia?: string
          texto?: string
          texto_sha256?: string
        }
        Relationships: [
          {
            foreignKeyName: "legislacao_artigos_norma_codigo_fkey"
            columns: ["norma_codigo"]
            isOneToOne: false
            referencedRelation: "legislacao_normas"
            referencedColumns: ["codigo"]
          },
        ]
      }
      legislacao_normas: {
        Row: {
          capturado_em: string
          codigo: string
          fonte_sha256: string
          fonte_url: string
          identificacao: string
          observacao: string
          status_vigencia: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          capturado_em?: string
          codigo: string
          fonte_sha256: string
          fonte_url: string
          identificacao: string
          observacao?: string
          status_vigencia?: string
          titulo: string
        }
        Update: {
          capturado_em?: string
          codigo?: string
          fonte_sha256?: string
          fonte_url?: string
          identificacao?: string
          observacao?: string
          status_vigencia?: string
          titulo?: string
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          created_at: string
          environment: string
          event_id: string
          event_type: string
          occurred_at: string | null
          paddle_subscription_id: string | null
          payload: Json | null
          processed_at: string | null
          provider: string
          provider_subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          environment: string
          event_id: string
          event_type: string
          occurred_at?: string | null
          paddle_subscription_id?: string | null
          payload?: Json | null
          processed_at?: string | null
          provider?: string
          provider_subscription_id?: string | null
        }
        Update: {
          created_at?: string
          environment?: string
          event_id?: string
          event_type?: string
          occurred_at?: string | null
          paddle_subscription_id?: string | null
          payload?: Json | null
          processed_at?: string | null
          provider?: string
          provider_subscription_id?: string | null
        }
        Relationships: []
      }
      pending_plan_grants: {
        Row: {
          created_at: string
          email: string
          note: string | null
          plan_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          note?: string | null
          plan_id: string
        }
        Update: {
          created_at?: string
          email?: string
          note?: string | null
          plan_id?: string
        }
        Relationships: []
      }
      petition_templates: {
        Row: {
          area: string | null
          created_at: string | null
          form_data: Json | null
          generated_text: string | null
          id: string
          name: string
          petition_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          created_at?: string | null
          form_data?: Json | null
          generated_text?: string | null
          id?: string
          name: string
          petition_type: string
          user_id: string
        }
        Update: {
          area?: string | null
          created_at?: string | null
          form_data?: Json | null
          generated_text?: string | null
          id?: string
          name?: string
          petition_type?: string
          user_id?: string
        }
        Relationships: []
      }
      petitions: {
        Row: {
          client_id: string | null
          created_at: string
          form_data: NonNullable<Json>
          generated_text: string
          id: string
          petition_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          form_data?: NonNullable<Json>
          generated_text?: string
          id?: string
          petition_type: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          form_data?: NonNullable<Json>
          generated_text?: string
          id?: string
          petition_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "petitions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          first_landing_path: string | null
          first_ref: string | null
          first_referrer_host: string | null
          first_touch_at: string | null
          first_utm_campaign: string | null
          first_utm_medium: string | null
          first_utm_source: string | null
          formatting_preferences: Json | null
          full_name: string | null
          ga4_client_id: string | null
          ga4_session_id: string | null
          id: string
          oab_number: string | null
          oab_state: string | null
          office_address: string | null
          office_email: string | null
          office_logo_url: string | null
          office_name: string | null
          office_phone: string | null
          onboarding_completed: boolean
          profile_type: string
          specialties: string[] | null
          trial_email_consented_at: string | null
          trial_email_opted_out_at: string | null
          trial_started_tracked_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          first_landing_path?: string | null
          first_ref?: string | null
          first_referrer_host?: string | null
          first_touch_at?: string | null
          first_utm_campaign?: string | null
          first_utm_medium?: string | null
          first_utm_source?: string | null
          formatting_preferences?: Json | null
          full_name?: string | null
          ga4_client_id?: string | null
          ga4_session_id?: string | null
          id?: string
          oab_number?: string | null
          oab_state?: string | null
          office_address?: string | null
          office_email?: string | null
          office_logo_url?: string | null
          office_name?: string | null
          office_phone?: string | null
          onboarding_completed?: boolean
          profile_type?: string
          specialties?: string[] | null
          trial_email_consented_at?: string | null
          trial_email_opted_out_at?: string | null
          trial_started_tracked_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          first_landing_path?: string | null
          first_ref?: string | null
          first_referrer_host?: string | null
          first_touch_at?: string | null
          first_utm_campaign?: string | null
          first_utm_medium?: string | null
          first_utm_source?: string | null
          formatting_preferences?: Json | null
          full_name?: string | null
          ga4_client_id?: string | null
          ga4_session_id?: string | null
          id?: string
          oab_number?: string | null
          oab_state?: string | null
          office_address?: string | null
          office_email?: string | null
          office_logo_url?: string | null
          office_name?: string | null
          office_phone?: string | null
          onboarding_completed?: boolean
          profile_type?: string
          specialties?: string[] | null
          trial_email_consented_at?: string | null
          trial_email_opted_out_at?: string | null
          trial_started_tracked_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      search_cache: {
        Row: {
          created_at: string
          fetched_at: string
          id: string
          raw_query: string
          results_found: number
          term_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fetched_at?: string
          id?: string
          raw_query: string
          results_found?: number
          term_key: string
        }
        Update: {
          created_at?: string
          fetched_at?: string
          id?: string
          raw_query?: string
          results_found?: number
          term_key?: string
        }
        Relationships: []
      }
      site_sections: {
        Row: {
          enabled: boolean
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      stj_acordaos: {
        Row: {
          arquivo_id: string
          arquivo_origem: string
          atualizado_em: string | null
          data_decisao: string | null
          data_publicacao: string | null
          data_publicacao_original: string | null
          ementa: string
          fonte_url: string
          id: string
          ingerido_em: string
          ministro_relator: string | null
          nome_orgao_julgador: string | null
          numero_processo: string | null
          numero_registro: string
          privacidade_pendente: boolean
          referencias_legislativas: NonNullable<Json>
          search_tsv: unknown
          sigla_classe: string | null
          stj_id: string
          tema: string | null
          tese_juridica: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_id: string
          arquivo_origem: string
          atualizado_em?: string | null
          data_decisao?: string | null
          data_publicacao?: string | null
          data_publicacao_original?: string | null
          ementa: string
          fonte_url: string
          id?: string
          ingerido_em?: string
          ministro_relator?: string | null
          nome_orgao_julgador?: string | null
          numero_processo?: string | null
          numero_registro: string
          privacidade_pendente?: boolean
          referencias_legislativas?: NonNullable<Json>
          search_tsv?: never
          sigla_classe?: string | null
          stj_id: string
          tema?: string | null
          tese_juridica?: string | null
        }
        Update: {
          arquivo_id?: string
          arquivo_origem?: string
          atualizado_em?: string | null
          data_decisao?: string | null
          data_publicacao?: string | null
          data_publicacao_original?: string | null
          ementa?: string
          fonte_url?: string
          id?: string
          ingerido_em?: string
          ministro_relator?: string | null
          nome_orgao_julgador?: string | null
          numero_processo?: string | null
          numero_registro?: string
          privacidade_pendente?: boolean
          referencias_legislativas?: NonNullable<Json>
          search_tsv?: never
          sigla_classe?: string | null
          stj_id?: string
          tema?: string | null
          tese_juridica?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stj_acordaos_arquivo_id_fkey"
            columns: ["arquivo_id"]
            isOneToOne: false
            referencedRelation: "stj_arquivos"
            referencedColumns: ["id"]
          },
        ]
      }
      stj_arquivos: {
        Row: {
          data_extracao: string | null
          dataset_slug: string
          descoberto_em: string
          erro: string | null
          id: string
          itens_atualizados: number
          itens_lidos: number
          itens_novos: number
          nome_arquivo: string
          orgao_julgador: string
          processado_em: string | null
          resource_id: string
          status: string
          tentativas: number
          url_download: string
          url_pagina: string
        }
        ComputedFields: never
        Insert: {
          data_extracao?: string | null
          dataset_slug: string
          descoberto_em?: string
          erro?: string | null
          id?: string
          itens_atualizados?: number
          itens_lidos?: number
          itens_novos?: number
          nome_arquivo: string
          orgao_julgador: string
          processado_em?: string | null
          resource_id: string
          status?: string
          tentativas?: number
          url_download: string
          url_pagina: string
        }
        Update: {
          data_extracao?: string | null
          dataset_slug?: string
          descoberto_em?: string
          erro?: string | null
          id?: string
          itens_atualizados?: number
          itens_lidos?: number
          itens_novos?: number
          nome_arquivo?: string
          orgao_julgador?: string
          processado_em?: string | null
          resource_id?: string
          status?: string
          tentativas?: number
          url_download?: string
          url_pagina?: string
        }
        Relationships: [
          {
            foreignKeyName: "stj_arquivos_dataset_slug_fkey"
            columns: ["dataset_slug"]
            isOneToOne: false
            referencedRelation: "stj_datasets"
            referencedColumns: ["slug"]
          },
        ]
      }
      stj_datasets: {
        Row: {
          listado_em: string
          slug: string
          titulo: string
          verificado_em: string | null
        }
        ComputedFields: never
        Insert: {
          listado_em?: string
          slug: string
          titulo?: string
          verificado_em?: string | null
        }
        Update: {
          listado_em?: string
          slug?: string
          titulo?: string
          verificado_em?: string | null
        }
        Relationships: []
      }
      stj_dispositivos_monitorados: {
        Row: {
          artigo: string | null
          ativo: boolean
          cabecalho: string
          id: string
          rotulo: string
          usado_em: string
        }
        ComputedFields: never
        Insert: {
          artigo?: string | null
          ativo?: boolean
          cabecalho: string
          id?: string
          rotulo: string
          usado_em: string
        }
        Update: {
          artigo?: string | null
          ativo?: boolean
          cabecalho?: string
          id?: string
          rotulo?: string
          usado_em?: string
        }
        Relationships: []
      }
      stj_ingestao_execucoes: {
        Row: {
          arquivos_descobertos: number
          arquivos_lidos: NonNullable<Json>
          concluido_em: string | null
          erros: NonNullable<Json>
          id: string
          iniciado_em: string
          itens_atualizados: number
          itens_fila: number
          itens_lidos: number
          itens_novos: number
          origem: string
          paginas_lidas: number
          status: string
        }
        ComputedFields: never
        Insert: {
          arquivos_descobertos?: number
          arquivos_lidos?: NonNullable<Json>
          concluido_em?: string | null
          erros?: NonNullable<Json>
          id?: string
          iniciado_em?: string
          itens_atualizados?: number
          itens_fila?: number
          itens_lidos?: number
          itens_novos?: number
          origem?: string
          paginas_lidas?: number
          status?: string
        }
        Update: {
          arquivos_descobertos?: number
          arquivos_lidos?: NonNullable<Json>
          concluido_em?: string | null
          erros?: NonNullable<Json>
          id?: string
          iniciado_em?: string
          itens_atualizados?: number
          itens_fila?: number
          itens_lidos?: number
          itens_novos?: number
          origem?: string
          paginas_lidas?: number
          status?: string
        }
        Relationships: []
      }
      stj_revisao_itens: {
        Row: {
          acordao_id: string
          criado_em: string
          decidido_em: string | null
          decidido_por: string | null
          dispositivos: string[]
          id: string
          motivos: string[]
          nota: string
          reaberto_em: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          acordao_id: string
          criado_em?: string
          decidido_em?: string | null
          decidido_por?: string | null
          dispositivos?: string[]
          id?: string
          motivos: string[]
          nota?: string
          reaberto_em?: string | null
          status?: string
        }
        Update: {
          acordao_id?: string
          criado_em?: string
          decidido_em?: string | null
          decidido_por?: string | null
          dispositivos?: string[]
          id?: string
          motivos?: string[]
          nota?: string
          reaberto_em?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "stj_revisao_itens_acordao_id_fkey"
            columns: ["acordao_id"]
            isOneToOne: true
            referencedRelation: "stj_acordaos"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          access_expires_at: string | null
          access_type: string
          cancel_at_period_end: boolean | null
          checkout_billing_type: string | null
          checkout_expires_at: string | null
          checkout_url: string | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          payment_provider_ref: string | null
          pending_plan_id: string | null
          plan_id: string
          price_id: string | null
          product_id: string | null
          provider: string
          provider_customer_id: string | null
          provider_subscription_id: string | null
          status: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_expires_at?: string | null
          access_type?: string
          cancel_at_period_end?: boolean | null
          checkout_billing_type?: string | null
          checkout_expires_at?: string | null
          checkout_url?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          payment_provider_ref?: string | null
          pending_plan_id?: string | null
          plan_id?: string
          price_id?: string | null
          product_id?: string | null
          provider?: string
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_expires_at?: string | null
          access_type?: string
          cancel_at_period_end?: boolean | null
          checkout_billing_type?: string | null
          checkout_expires_at?: string | null
          checkout_url?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          payment_provider_ref?: string | null
          pending_plan_id?: string | null
          plan_id?: string
          price_id?: string | null
          product_id?: string | null
          provider?: string
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sumulas: {
        Row: {
          area: string | null
          created_at: string
          data_aprovacao: string | null
          embedding: string | null
          enunciado: string
          id: string
          numero: number
          situacao: string
          source_url: string | null
          tipo: string
          tribunal: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          created_at?: string
          data_aprovacao?: string | null
          embedding?: string | null
          enunciado: string
          id?: string
          numero: number
          situacao?: string
          source_url?: string | null
          tipo?: string
          tribunal: string
          updated_at?: string
        }
        Update: {
          area?: string | null
          created_at?: string
          data_aprovacao?: string | null
          embedding?: string | null
          enunciado?: string
          id?: string
          numero?: number
          situacao?: string
          source_url?: string | null
          tipo?: string
          tribunal?: string
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          company: string
          consent_confirmed: boolean
          created_at: string
          id: string
          name: string
          photo_path: string | null
          position: number
          published: boolean
          quote: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company?: string
          consent_confirmed?: boolean
          created_at?: string
          id?: string
          name: string
          photo_path?: string | null
          position?: number
          published?: boolean
          quote: string
          role?: string
          updated_at?: string
        }
        Update: {
          company?: string
          consent_confirmed?: boolean
          created_at?: string
          id?: string
          name?: string
          photo_path?: string | null
          position?: number
          published?: boolean
          quote?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      tj_scraping_config: {
        Row: {
          created_at: string | null
          last_scraped_at: string | null
          nome_completo: string
          portal_url: string | null
          priority: number | null
          scraping_frequency: string | null
          sistema: string
          status: string | null
          tribunal: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          last_scraped_at?: string | null
          nome_completo: string
          portal_url?: string | null
          priority?: number | null
          scraping_frequency?: string | null
          sistema?: string
          status?: string | null
          tribunal: string
        }
        Update: {
          created_at?: string | null
          last_scraped_at?: string | null
          nome_completo?: string
          portal_url?: string | null
          priority?: number | null
          scraping_frequency?: string | null
          sistema?: string
          status?: string | null
          tribunal?: string
        }
        Relationships: []
      }
      trf4_acordaos: {
        Row: {
          atualizado_em: string
          ciclo_id: string
          classe: string | null
          conteudo_hash: string
          data_julgamento: string | null
          data_publicacao: string
          dispositivo: string
          ementa: string
          fonte_url: string
          id: string
          id_jurisprudencia: string
          ingerido_em: string
          numero_processo: string
          orgao_julgador: string | null
          privacidade_pendente: boolean
          relator: string | null
          search_tsv: unknown
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          ciclo_id: string
          classe?: string | null
          conteudo_hash: string
          data_julgamento?: string | null
          data_publicacao: string
          dispositivo: string
          ementa: string
          fonte_url: string
          id?: string
          id_jurisprudencia: string
          ingerido_em?: string
          numero_processo: string
          orgao_julgador?: string | null
          privacidade_pendente?: boolean
          relator?: string | null
          search_tsv?: never
          uf?: string | null
        }
        Update: {
          atualizado_em?: string
          ciclo_id?: string
          classe?: string | null
          conteudo_hash?: string
          data_julgamento?: string | null
          data_publicacao?: string
          dispositivo?: string
          ementa?: string
          fonte_url?: string
          id?: string
          id_jurisprudencia?: string
          ingerido_em?: string
          numero_processo?: string
          orgao_julgador?: string | null
          privacidade_pendente?: boolean
          relator?: string | null
          search_tsv?: never
          uf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trf4_acordaos_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "trf4_ciclos"
            referencedColumns: ["id"]
          },
        ]
      }
      trf4_ciclos: {
        Row: {
          concluido_em: string | null
          criado_em: string
          erro: string | null
          fim: string
          id: string
          inicio: string
          origem: string
          proxima_pagina: number
          sessao: NonNullable<Json>
          status: string
          total_itens: number | null
          total_paginas: number | null
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          criado_em?: string
          erro?: string | null
          fim: string
          id?: string
          inicio: string
          origem: string
          proxima_pagina?: number
          sessao?: NonNullable<Json>
          status?: string
          total_itens?: number | null
          total_paginas?: number | null
        }
        Update: {
          concluido_em?: string | null
          criado_em?: string
          erro?: string | null
          fim?: string
          id?: string
          inicio?: string
          origem?: string
          proxima_pagina?: number
          sessao?: NonNullable<Json>
          status?: string
          total_itens?: number | null
          total_paginas?: number | null
        }
        Relationships: []
      }
      trf4_controle: {
        Row: {
          chave: boolean
          ciclo_id: string | null
          expira_em: string | null
          requisicao_aberta: boolean
          token: string | null
          ultimo_acesso: string | null
        }
        ComputedFields: never
        Insert: {
          chave?: boolean
          ciclo_id?: string | null
          expira_em?: string | null
          requisicao_aberta?: boolean
          token?: string | null
          ultimo_acesso?: string | null
        }
        Update: {
          chave?: boolean
          ciclo_id?: string | null
          expira_em?: string | null
          requisicao_aberta?: boolean
          token?: string | null
          ultimo_acesso?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trf4_controle_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "trf4_ciclos"
            referencedColumns: ["id"]
          },
        ]
      }
      trf4_execucoes: {
        Row: {
          ciclo_id: string
          concluido_em: string | null
          erro: string | null
          id: string
          iniciado_em: string
          itens_atualizados: number
          itens_novos: number
          paginas_lidas: number
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          ciclo_id: string
          concluido_em?: string | null
          erro?: string | null
          id?: string
          iniciado_em?: string
          itens_atualizados?: number
          itens_novos?: number
          paginas_lidas?: number
          status?: string
          token: string
        }
        Update: {
          ciclo_id?: string
          concluido_em?: string | null
          erro?: string | null
          id?: string
          iniciado_em?: string
          itens_atualizados?: number
          itens_novos?: number
          paginas_lidas?: number
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "trf4_execucoes_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "trf4_ciclos"
            referencedColumns: ["id"]
          },
        ]
      }
      trf4_paginas: {
        Row: {
          bytes: number
          ciclo_id: string
          confirmada_em: string
          duracao_ms: number
          id: string
          identificadores: string[]
          itens_atualizados: number
          itens_novos: number
          pagina: number
          total_itens: number
          total_paginas: number
        }
        ComputedFields: never
        Insert: {
          bytes: number
          ciclo_id: string
          confirmada_em?: string
          duracao_ms: number
          id?: string
          identificadores: string[]
          itens_atualizados: number
          itens_novos: number
          pagina: number
          total_itens: number
          total_paginas: number
        }
        Update: {
          bytes?: number
          ciclo_id?: string
          confirmada_em?: string
          duracao_ms?: number
          id?: string
          identificadores?: string[]
          itens_atualizados?: number
          itens_novos?: number
          pagina?: number
          total_itens?: number
          total_paginas?: number
        }
        Relationships: [
          {
            foreignKeyName: "trf4_paginas_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "trf4_ciclos"
            referencedColumns: ["id"]
          },
        ]
      }
      trf4_versoes: {
        Row: {
          acordao_id: string
          ciclo_id: string
          conteudo_hash: string
          id: string
          registrado_em: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          acordao_id: string
          ciclo_id: string
          conteudo_hash: string
          id?: string
          registrado_em?: string
          snapshot: NonNullable<Json>
        }
        Update: {
          acordao_id?: string
          ciclo_id?: string
          conteudo_hash?: string
          id?: string
          registrado_em?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "trf4_versoes_acordao_id_fkey"
            columns: ["acordao_id"]
            isOneToOne: false
            referencedRelation: "trf4_acordaos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trf4_versoes_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "trf4_ciclos"
            referencedColumns: ["id"]
          },
        ]
      }
      trial_email_deliveries: {
        Row: {
          claimed_at: string
          finished_at: string | null
          id: string
          provider_id: string | null
          stage: number
          status: string
          trial_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          finished_at?: string | null
          id?: string
          provider_id?: string | null
          stage: number
          status?: string
          trial_id: string
          user_id: string
        }
        Update: {
          claimed_at?: string
          finished_at?: string | null
          id?: string
          provider_id?: string | null
          stage?: number
          status?: string
          trial_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trial_email_deliveries_trial_id_fkey"
            columns: ["trial_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      trial_email_settings: {
        Row: {
          activated_at: string | null
          enabled: boolean
          id: boolean
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          enabled?: boolean
          id?: boolean
        }
        Update: {
          activated_at?: string | null
          enabled?: boolean
          id?: boolean
        }
        Relationships: []
      }
      trial_email_tokens: {
        Row: {
          created_at: string
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          token_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      unidades_fiscais: {
        Row: {
          ano: number
          codigo: string
          created_at: string
          fonte_normativa: string | null
          id: string
          valor: number
          vigencia_inicio: string
        }
        ComputedFields: never
        Insert: {
          ano: number
          codigo: string
          created_at?: string
          fonte_normativa?: string | null
          id?: string
          valor: number
          vigencia_inicio: string
        }
        Update: {
          ano?: number
          codigo?: string
          created_at?: string
          fonte_normativa?: string | null
          id?: string
          valor?: number
          vigencia_inicio?: string
        }
        Relationships: []
      }
      usage_tracking: {
        Row: {
          action: string
          created_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      uso_eventos: {
        Row: {
          created_at: string
          id: string
          quantidade: number
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quantidade?: number
          tipo: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          quantidade?: number
          tipo?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_decisions_por_tribunal: {
        Args: Record<PropertyKey, never>
        Returns: {
          indexadas: number
          total: number
          tribunal: string
          ultima_entrada: string
          ultimos_7d: number
        }[]
      }
      admin_ingest_runs: {
        Args: { p_limit?: number }
        Returns: {
          executed_at: string
          id: string
          phase: number
          results: Json
          total_ingested: number
        }[]
      }
      ai_usage_summary: {
        Args: { p_days?: number }
        Returns: {
          chamadas: number
          custo_usd: number
          dia: string
          falhas: number
          function_name: string
          input_tokens: number
          output_tokens: number
          reasoning_tokens: number
          sem_preco: number
        }[]
      }
      apply_institutional_access: {
        Args: { p_grant_id: string; p_user_id: string }
        Returns: undefined
      }
      create_editorial_rule_version: {
        Args: {
          p_affected_paths: Json
          p_review_reason: string
          p_rule_key: string
          p_sources: Json
          p_statement: string
          p_title: string
        }
        Returns: string
      }
      decision_privacy_requires_review: {
        Args: { doc: Json }
        Returns: boolean
      }
      get_user_plan: {
        Args: { p_env?: string; p_user_id: string }
        Returns: string
      }
      grant_institutional_access: {
        Args: { p_email: string; p_institution: string; p_seats?: number }
        Returns: string
      }
      has_active_subscription: {
        Args: { check_env?: string; user_uuid: string }
        Returns: boolean
      }
      has_editorial_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_editorial_admin_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_escritorio_plan: { Args: { _uid: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_tribunais: {
        Args: Record<PropertyKey, never>
        Returns: {
          nome_completo: string
          tribunal: string
        }[]
      }
      record_editorial_review: {
        Args: {
          p_decision: string
          p_declared_reviewer_name?: string
          p_expected_fingerprint: string
          p_justification?: string
          p_version_id: string
        }
        Returns: string
      }
      revoke_institutional_access: {
        Args: { p_email: string }
        Returns: boolean
      }
      search_decisions: {
        Args: {
          filter_comarca_pequena?: boolean
          filter_instancia?: string
          filter_only_julgados?: boolean
          filter_ramo?: string
          filter_tribunal?: string
          filter_uf?: string
          result_limit?: number
          result_offset?: number
          search_query: string
        }
        Returns: {
          comarca: string
          comarca_pequena: boolean
          created_at: string
          data_decisao: string
          ementa: string
          id: string
          instancia: string
          numero_processo: string
          orgao_julgador: string
          ramos_direito: string[]
          rank: number
          relator: string
          resultado: string
          resultado_descricao: string
          resumo_ia: string
          score_utilidade: number
          source_url: string
          temas_juridicos: string[]
          tipo_decisao: string
          tribunal: string
          uf: string
          upvotes: number
          view_count: number
        }[]
      }
      search_decisions_vector: {
        Args: {
          match_count?: number
          match_threshold?: number
          only_julgados?: boolean
          query_embedding: string
        }
        Returns: {
          comarca: string
          comarca_pequena: boolean
          created_at: string
          data_decisao: string
          ementa: string
          id: string
          instancia: string
          numero_processo: string
          orgao_julgador: string
          ramos_direito: string[]
          relator: string
          resultado: string
          resultado_descricao: string
          resumo_ia: string
          score_utilidade: number
          similarity: number
          source_url: string
          temas_juridicos: string[]
          tipo_decisao: string
          tribunal: string
          uf: string
          upvotes: number
          view_count: number
        }[]
      }
      search_sumulas: {
        Args: {
          filter_area?: string
          filter_tribunal?: string
          include_nao_vigentes?: boolean
          result_limit?: number
          search_query: string
        }
        Returns: {
          area: string
          data_aprovacao: string
          enunciado: string
          id: string
          numero: number
          rank: number
          situacao: string
          source_url: string
          tipo: string
          tribunal: string
        }[]
      }
      sem_acento: { Args: { t: string }; Returns: string }
      set_trial_email_preference: {
        Args: { p_enabled: boolean }
        Returns: undefined
      }
      start_trial_if_eligible: {
        Args: { p_env: string; p_user_id: string }
        Returns: boolean
      }
      stj_buscar_publico: {
        Args: {
          p_consulta?: string
          p_limite?: number
          p_offset?: number
          p_orgao?: string
        }
        Returns: {
          data_decisao: string
          data_publicacao: string
          data_publicacao_original: string
          ementa: string
          fonte_url: string
          id: string
          ministro_relator: string
          nome_orgao_julgador: string
          numero_processo: string
          numero_registro: string
          sigla_classe: string
          tema: string
          tese_juridica: string
          total: number
        }[]
      }
      stj_buscar_publico_com_filtros: {
        Args: {
          p_consulta?: string
          p_data_ate?: string
          p_data_de?: string
          p_limite?: number
          p_offset?: number
          p_orgao?: string
          p_orgao_julgador?: string
        }
        Returns: {
          data_decisao: string
          data_publicacao: string
          data_publicacao_original: string
          ementa: string
          fonte_url: string
          id: string
          ministro_relator: string
          nome_orgao_julgador: string
          numero_processo: string
          numero_registro: string
          sigla_classe: string
          tema: string
          tese_juridica: string
          total: number
        }[]
      }
      stj_importar_lote: {
        Args: { p_arquivo_id: string; p_itens: Json }
        Returns: Json
      }
      stj_parse_data: { Args: { formato: string; t: string }; Returns: string }
      stj_registrar_revisao: {
        Args: { p_item_id: string; p_nota?: string; p_status: string }
        Returns: undefined
      }
      trf4_confirmar_pagina: {
        Args: {
          p_bytes: number
          p_duracao_ms: number
          p_itens: Json
          p_pagina: number
          p_sessao: Json
          p_token: string
          p_total_itens: number
          p_total_paginas: number
        }
        Returns: Json
      }
      trf4_encerrar: {
        Args: { p_erro?: string; p_token: string }
        Returns: undefined
      }
      trf4_iniciar: {
        Args: { p_fim: string; p_inicio: string; p_origem: string }
        Returns: string
      }
      trf4_requisicao: {
        Args: { p_concluida?: boolean; p_token: string }
        Returns: number
      }
      trf4_reservar: {
        Args: { p_ciclo: string; p_retomar?: boolean }
        Returns: Json
      }
      unschedule_backfill_embeddings: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      uso_eventos_resumo: {
        Args: { p_desde: string }
        Returns: {
          mes: number
          tipo: string
          total: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
