import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { LegalDisclaimer } from "@/components/LegalDisclaimer";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AppFooter } from "@/components/AppFooter";
import { Send, Loader2, Scale, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { notifyUsageConsumed } from "@/hooks/useUsage";

type Message = { role: "user" | "assistant"; content: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-juris`;

function extractMetadata(text: string): { area?: string; leis: string[] } {
  const metaMatch = text.match(/<!--\s*META:\s*(\{.*?\})\s*-->/s);
  if (metaMatch) {
    try {
      const meta = JSON.parse(metaMatch[1]);
      return { area: meta.area, leis: meta.leis || [] };
    } catch {}
  }
  const leis: string[] = [];
  const leiRegex = /(?:Lei|Decreto-Lei|Código)\s+(?:nº\s+)?[\d.]+\/\d{4}/gi;
  const matches = text.match(leiRegex);
  if (matches) leis.push(...[...new Set(matches)]);
  return { leis };
}

function stripMeta(text: string): string {
  return text.replace(/<!--\s*META:.*?-->/gs, "").trim();
}

export default function Chat() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLawyer } = useUserProfile();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const diagnosticoConsumed = useRef(false);
  const perguntaConsumed = useRef(false);
  const [guestDone, setGuestDone] = useState(false);

  // A completed calculation pre-fills a question, never sends or charges on navigation.
  useEffect(() => {
    const state = location.state as { calculationPrompt?: unknown } | null;
    if (typeof state?.calculationPrompt !== 'string' || !state.calculationPrompt.trim()) return;
    setInput(state.calculationPrompt.slice(0, 12000));
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  // Pre-populate messages from Diagnóstico navigation
  useEffect(() => {
    const state = location.state as {
      fromDiagnostico?: boolean;
      situacao?: string;
      diagnosticoSummary?: string;
    } | null;

    if (state?.fromDiagnostico && state.situacao && state.diagnosticoSummary && !diagnosticoConsumed.current) {
      diagnosticoConsumed.current = true;
      setMessages([
        { role: "user", content: state.situacao },
        { role: "assistant", content: state.diagnosticoSummary },
      ]);
      // Clear the state to prevent re-trigger on refresh
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, navigate, location.pathname]);

  // Pergunta vinda da caixa da home (?q=): envia uma vez.
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q")?.trim();
    if (!q || perguntaConsumed.current) return;
    perguntaConsumed.current = true;
    navigate(location.pathname, { replace: true });
    handleSend(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const saveConversationMetadata = async (allMessages: Message[]) => {
    if (!user) return;
    const lastAssistant = [...allMessages].reverse().find(m => m.role === "assistant");
    if (!lastAssistant) return;
    const meta = extractMetadata(lastAssistant.content);
    const firstUserMsg = allMessages.find(m => m.role === "user");
    try {
      await supabase.from("chat_conversations").insert({
        user_id: user.id,
        area_do_direito: meta.area || null,
        leis_citadas: meta.leis,
        mensagem_resumo: firstUserMsg?.content?.slice(0, 200) || null,
      } as any);
    } catch (e) {
      console.error("Failed to save chat metadata:", e);
    }
  };

  const handleSend = async (texto?: string) => {
    const trimmed = (texto ?? input).trim();
    if (!trimmed || isLoading || (!user && guestDone)) return;

    const userMsg: Message = { role: "user", content: trimmed };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    let assistantSoFar = "";
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      const displayText = stripMeta(assistantSoFar);
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: displayText } : m);
        }
        return [...prev, { role: "assistant", content: displayText }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? ""}`,
          "x-payment-env": import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN?.startsWith("test_") ? "sandbox" : "live",
        },
        body: JSON.stringify({ messages: newMessages, isLawyer }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => null);
        if (resp.status === 429 && errData?.guest_limit) {
          setGuestDone(true);
        } else if (resp.status === 429 && errData?.limit_reached) {
          toast({
            title: "Limite mensal atingido",
            description: errData.error || "Você atingiu o limite de mensagens do plano gratuito.",
            variant: "destructive",
            action: (
              <Button variant="outline" size="sm" onClick={() => navigate("/planos")}>
                Ver planos
              </Button>
            ),
          });
        } else {
          toast({ title: "Erro", description: errData?.error || "Erro ao conectar com a IA.", variant: "destructive" });
        }
        setIsLoading(false);
        return;
      }

      if (!resp.body) throw new Error("No response body");
      notifyUsageConsumed();

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });
        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") { streamDone = true; break; }
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {}
        }
      }

      if (!user) setGuestDone(true);
      saveConversationMetadata([...newMessages, { role: "assistant", content: assistantSoFar }]);
    } catch (err: any) {
      toast({ title: "Erro", description: err.message || "Falha na conexão.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream text-navy">
      <AppHeader />
      <SEO title="Chat jurídico com IA | Honorífico" description="Converse com a IA jurídica do Honorífico sobre qualquer tema do Direito brasileiro, com respostas fundamentadas." path="/chat" />
      <LegalDisclaimer />
      <main className="container flex max-w-[1120px] flex-1 flex-col px-4 py-12 sm:px-6 md:py-16">
        <header className="mb-8 max-w-[60ch]">
          <h1 className="text-h1 text-navy">Chat jurídico</h1>
          <p className="mt-4 text-note text-navy/70">
            {isLawyer ? "Modo Advogado: respostas técnicas" : "Modo Cidadão: linguagem acessível"}
          </p>
        </header>

        <section aria-label="Conversa jurídica" className="flex min-h-[28rem] flex-1 flex-col overflow-hidden rounded-lg border border-cream-dark bg-white sm:min-h-[34rem]">
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8" aria-live="polite">
          {messages.length === 0 && (
            <div className="flex min-h-48 max-w-2xl flex-col justify-center py-8 sm:min-h-72">
              <h2 className="text-h2 text-navy">Comece pela sua dúvida</h2>
              <p className="mt-4 max-w-[60ch] text-body-serif text-navy/70">
                Tire dúvidas sobre direitos, legislação brasileira, prazos processuais e muito mais.
                {!isLawyer && " Respostas adaptadas para linguagem acessível."}
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-navy">
                  <Scale className="h-4 w-4 text-cream" />
                </div>
              )}
              <div className={`max-w-[85%] rounded-lg px-5 py-4 ${msg.role === "user" ? "bg-navy text-cream" : "bg-cream text-navy"}`}>
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm max-w-none prose-headings:text-navy prose-p:text-navy">
                    <ReactMarkdown components={{
                      a: ({ href, children }) => (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-navy underline decoration-navy/30 hover:decoration-navy">{children}</a>
                      ),
                    }}>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                )}
              </div>
              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-cream-dark">
                  <User className="h-4 w-4 text-navy" />
                </div>
              )}
            </div>
          ))}

          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-navy">
                <Scale className="h-4 w-4 text-cream" />
              </div>
              <div className="rounded-lg bg-cream px-5 py-4">
                <Loader2 className="h-4 w-4 animate-spin text-navy/60" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="sticky bottom-0 border-t border-cream-dark bg-white p-4 sm:p-5">
          {!user && guestDone ? (
            <div className="space-y-3 rounded-lg border border-cream-dark bg-cream p-4">
              <p className="text-sm text-navy">
                Esta foi sua pergunta de demonstração. Crie sua conta grátis para continuar a conversa e usar as outras ferramentas. O teste de 7 dias do plano Profissional começa na primeira Análise, Diagnóstico ou Petição, sem cartão.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => navigate("/auth?mode=signup")}>Criar conta grátis</Button>
                <Button variant="outline" onClick={() => navigate("/auth")}>Entrar</Button>
              </div>
            </div>
          ) : (
            <div className="flex items-end gap-2">
              <Textarea
                aria-label="Digite sua dúvida jurídica"
                placeholder="Digite sua dúvida jurídica..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                className="min-h-12 max-h-32 resize-none rounded border-cream-dark bg-white text-navy placeholder:text-navy/50 focus-visible:ring-gold"
                rows={1}
              />
              <Button
                size="icon"
                aria-label="Enviar pergunta"
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="h-12 w-12 shrink-0 rounded bg-navy text-cream hover:bg-navy-medium"
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </Button>
            </div>
          )}
          {!user && !guestDone && (
            <p className="mt-2 text-note text-navy/60">Sem conta, você pode fazer 1 pergunta por dia.</p>
          )}
        </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
