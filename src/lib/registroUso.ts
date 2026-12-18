import { supabase } from "@/integrations/supabase/client";

/**
 * Anota, para o resumo de uso da conta, que uma memória de cálculo foi exportada.
 * É informativo e fica fora das cotas: sem sessão não grava nada, e uma falha
 * nunca interrompe o download.
 */
export function registrarExportacaoCalculo(): void {
  void (async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user?.id;
      if (!userId) return;
      await supabase.from("uso_eventos").insert({ user_id: userId, tipo: "calculo_exportado" });
    } catch {
      /* registro acessório */
    }
  })();
}
