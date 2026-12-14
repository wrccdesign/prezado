import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SEO } from "@/components/SEO";
import Logo from "@/components/Logo";
import { GoogleIcon } from "@/components/GoogleIcon";


const UF_LIST = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

const SPECIALTIES = [
  { id: "civil", label: "Civil" },
  { id: "trabalhista", label: "Trabalhista" },
  { id: "criminal", label: "Criminal" },
  { id: "familia", label: "Família" },
  { id: "tributario", label: "Tributário" },
  { id: "empresarial", label: "Empresarial" },
  { id: "previdenciario", label: "Previdenciário" },
  { id: "ambiental", label: "Ambiental" },
];

export default function Auth() {
  const { user, loading, signUp, signIn, signInWithGoogle, resetPassword } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(() => new URLSearchParams(location.search).get("mode") === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);


  const [isLawyer, setIsLawyer] = useState(false);
  const [oabNumber, setOabNumber] = useState("");
  const [oabState, setOabState] = useState("");
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [officeName, setOfficeName] = useState("");
  const [trialEmails, setTrialEmails] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  const nextParam = new URLSearchParams(location.search).get("next");
  const safeNext = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/\\") ? nextParam : null;
  const requestedPath = safeNext
    ?? (typeof location.state === "object" && location.state
      ? ("redirectTo" in location.state
          ? String(location.state.redirectTo)
          : "from" in location.state
            ? String(location.state.from)
            : "/")
      : "/");


  if (user) return <Navigate to={requestedPath} replace />;

  const toggleSpecialty = (specId: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(specId) ? prev.filter((s) => s !== specId) : [...prev, specId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isSignUp) {
        const lawyerProfile = isLawyer && oabNumber && oabState ? {
          profile_type: "advogado" as const,
          oab_number: oabNumber.trim(),
          oab_state: oabState,
          specialties: selectedSpecialties,
          office_name: officeName.trim() || null,
        } : undefined;
        const { error } = await signUp(email, password, lawyerProfile, trialEmails);
        if (error) {
          toast({ title: "Erro no cadastro", description: error.message, variant: "destructive" });
        } else {
          toast({ title: "Cadastro realizado!", description: "Verifique seu e-mail para confirmar a conta." });
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          toast({ title: "Não foi possível entrar", description: error.message, variant: "destructive" });
        } else {
          navigate(requestedPath, { replace: true });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    const { error, redirected } = await signInWithGoogle(requestedPath);
    if (error) {
      setGoogleLoading(false);
      toast({ title: "Não foi possível entrar com o Google", description: error.message, variant: "destructive" });
      return;
    }
    if (redirected) return; // o navegador está indo para o Google
    setGoogleLoading(false);
    navigate(requestedPath, { replace: true });
  };

  const handleForgotPassword = async () => {


    if (!email.trim()) {
      toast({ title: "Informe seu e-mail", description: "Digite o e-mail da conta antes de recuperar a senha.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { error } = await resetPassword(email);
    setSubmitting(false);
    if (error) {
      toast({ title: "Erro ao recuperar senha", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Confira seu e-mail", description: "Enviamos um link para você criar uma nova senha." });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8 bg-navy">
      <SEO title="Entrar ou cadastrar | Honorífico" description="Acesse sua conta Honorífico ou crie um cadastro gratuito para usar as ferramentas de IA jurídica." path="/auth" />
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <Logo className="h-12 mx-auto mb-4" />
          <p className="mt-2 text-primary-foreground">Assistente jurídico inteligente para o Direito brasileiro</p>
        </div>

        <Card>
          <CardHeader>
            <h1 className="sr-only">Acesse sua conta ou cadastre-se no Honorífico</h1>
            <CardTitle className="text-xl">{isSignUp ? "Criar conta" : "Entrar"}</CardTitle>
            <CardDescription>
              {isSignUp ? "Crie sua conta para salvar suas análises" : "Acesse sua conta para continuar"}
            </CardDescription>
          </CardHeader>
          <CardContent>

            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={handleGoogle}
              disabled={googleLoading || submitting}
            >
              <GoogleIcon className="h-4 w-4" />
              {googleLoading ? "Conectando..." : "Continuar com Google"}
            </Button>

            <div className="my-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">ou</span>
              <span className="h-px flex-1 bg-border" />
            </div>


            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input id="password" type="password" placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                {!isSignUp && (
                  <button type="button" onClick={handleForgotPassword} disabled={submitting} className="text-sm text-primary hover:underline disabled:opacity-50">
                    Esqueci minha senha
                  </button>
                )}
              </div>

              {isSignUp && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="is-lawyer" className="text-sm font-medium">Você é advogado?</Label>
                    <Switch id="is-lawyer" checked={isLawyer} onCheckedChange={setIsLawyer} />
                  </div>

                  {isLawyer && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label htmlFor="oab-number">Número OAB</Label>
                          <Input id="oab-number" type="text" placeholder="123456" value={oabNumber} onChange={(e) => setOabNumber(e.target.value)} required={isLawyer} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="oab-state">Estado</Label>
                          <Select value={oabState} onValueChange={setOabState} required={isLawyer}>
                            <SelectTrigger id="oab-state"><SelectValue placeholder="UF" /></SelectTrigger>
                            <SelectContent>
                              {UF_LIST.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Especialidades</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {SPECIALTIES.map((spec) => (
                            <div key={spec.id} className="flex items-center space-x-2">
                              <Checkbox id={`spec-${spec.id}`} checked={selectedSpecialties.includes(spec.id)} onCheckedChange={() => toggleSpecialty(spec.id)} />
                              <label htmlFor={`spec-${spec.id}`} className="text-sm font-medium leading-none cursor-pointer">{spec.label}</label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="office-name">Nome do escritório (opcional)</Label>
                        <Input id="office-name" type="text" placeholder="Ex: Advocacia Silva & Associados" value={officeName} onChange={(e) => setOfficeName(e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isSignUp && (
                <div className="flex items-start gap-3">
                  <Checkbox id="trial-emails" className="mt-1" checked={trialEmails} onCheckedChange={(v) => setTrialEmails(v === true)} />
                  <Label htmlFor="trial-emails" className="font-normal leading-snug text-muted-foreground">
                    Quero receber os e-mails de orientação do teste de IA, nos dias 1, 5 e 7. É opcional e posso parar quando quiser.
                  </Label>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Aguarde..." : isSignUp ? "Criar conta" : "Entrar"}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              <button type="button" onClick={() => { setIsSignUp(!isSignUp); setIsLawyer(false); }} className="text-primary hover:underline">
                {isSignUp ? "Já tem conta? Entrar" : "Não tem conta? Cadastre-se"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
