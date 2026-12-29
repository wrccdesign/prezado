import { CUSTAS_PUBLICADOS } from "./seo/custasTribunais";
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { UserProfileProvider } from "@/contexts/UserProfileContext";
const Auth = lazy(() => import("./pages/Auth"));
const History = lazy(() => import("./pages/History"));
const Petition = lazy(() => import("./pages/Petition"));
const Chat = lazy(() => import("./pages/Chat"));
const Calculators = lazy(() => import("./pages/Calculators"));
const CalculatorEmbed = lazy(() => import("./pages/calculators/CalculatorEmbed"));
const CalculatorPartners = lazy(() => import("./pages/calculators/CalculatorPartners"));
const CorrecaoMonetariaLanding = lazy(() => import("./pages/calculators/CorrecaoMonetariaLanding"));
const CorrecaoIndiceLanding = lazy(() => import("./pages/calculators/CorrecaoIndiceLanding"));
const CalculadoraSituacaoLanding = lazy(() => import("./pages/calculators/CalculadoraSituacaoLanding"));
import { CALCULADORA_SITUACOES } from "./seo/calculadoraSituacoes";
const PrazoProcessualLanding = lazy(() => import("./pages/calculators/PrazoProcessualLanding"));
const CpfCnpjLanding = lazy(() => import("./pages/calculators/CpfCnpjLanding"));
const OperacoesDatasLanding = lazy(() => import("./pages/calculators/OperacoesDatasLanding"));
const CustasTribunalLanding = lazy(() => import("./pages/calculators/CustasTribunalLanding"));
const RescisaoTrabalhistaLanding = lazy(() => import("./pages/calculators/RescisaoTrabalhistaLanding"));
const RescisaoSituacaoLanding = lazy(() => import("./pages/calculators/RescisaoSituacaoLanding"));
const PensaoAlimenticiaLanding = lazy(() => import("./pages/calculators/PensaoAlimenticiaLanding"));
const LawyerDashboard = lazy(() => import("./pages/LawyerDashboard"));
const ResumoCliente = lazy(() => import("./pages/ResumoCliente"));
const ConfiraProtocolo = lazy(() => import("./pages/ConfiraProtocolo"));
const Diagnostico = lazy(() => import("./pages/Diagnostico"));
const MeuCaso = lazy(() => import("./pages/MeuCaso"));
const Inicio = lazy(() => import("./pages/Inicio"));
const DiagnosticoLanding = lazy(() => import("./pages/DiagnosticoLanding"));

const Jurisprudencia = lazy(() => import("./pages/Jurisprudencia"));
const DecisaoDetalhe = lazy(() => import("./pages/DecisaoDetalhe"));
const JurisprudenciaTemaLanding = lazy(() => import("./pages/JurisprudenciaTemaLanding"));
const JurisprudenciaStj = lazy(() => import("./pages/JurisprudenciaStj"));
import LandingPage from "./pages/LandingPage";
const AdminIngestao = lazy(() => import("./pages/AdminIngestao"));
const AdminColeta = lazy(() => import("./pages/AdminColeta"));
const AdminRevisaoJuridica = lazy(() => import("./pages/AdminRevisaoJuridica"));
const AdminDepoimentos = lazy(() => import("./pages/AdminDepoimentos"));
const Comparativo = lazy(() => import("./pages/Comparativo"));
const ComoAdvogadosUsam = lazy(() => import("./pages/ComoAdvogadosUsam"));
const Legislacao = lazy(() => import("./pages/Legislacao"));
import Sobre from "./pages/Sobre";
const GuiaPage = lazy(() => import("./pages/guias/GuiaPage"));
const GuiasIndex = lazy(() => import("./pages/guias/GuiasIndex"));
const ChatgptJuridico = lazy(() => import("./pages/ChatgptJuridico"));
const Planos = lazy(() => import("./pages/Planos"));
const ModelosMinutas = lazy(() => import("./pages/ModelosMinutas"));
const MinutaDetalhe = lazy(() => import("./pages/MinutaDetalhe"));
const Conta = lazy(() => import("./pages/Conta"));
const EmailUnsubscribe = lazy(() => import("./pages/EmailUnsubscribe"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Termos = lazy(() => import("./pages/Termos"));
const MapaDoSite = lazy(() => import("./pages/MapaDoSite"));
const Reembolso = lazy(() => import("./pages/Reembolso"));
const Privacidade = lazy(() => import("./pages/Privacidade"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent"));

import { PostAuthRedirect } from "@/components/PostAuthRedirect";
import { ProfileOnboardingDialog } from "@/components/ProfileOnboardingDialog";
import { ScrollToTop } from "@/components/ScrollToTop";



const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="animate-pulse text-muted-foreground">Carregando...</div></div>;
  if (!user) return <Navigate to="/auth" replace state={{ redirectTo: `${location.pathname}${location.search}` }} />;
  return <>{children}</>;
}

function HomeRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="animate-pulse text-muted-foreground">Carregando...</div></div>;
  if (!user) return <LandingPage />;
  return <Inicio />;
}

function DiagnosticoRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="animate-pulse text-muted-foreground">Carregando...</div></div>;
  if (!user) return <DiagnosticoLanding />;
  return <MeuCaso />;
}


function AccountDialogs() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/incorporar/") || pathname === "/email/descadastro") return null;
  return <><PostAuthRedirect /><ProfileOnboardingDialog /></>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <UserProfileProvider>
            <ScrollToTop />
            <AccountDialogs />
            <Suspense fallback={<div role="status" className="flex min-h-screen items-center justify-center text-muted-foreground">Carregando página...</div>}>
            <Routes>

              <Route path="/auth" element={<Auth />} />
              <Route path="/email/descadastro" element={<EmailUnsubscribe />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

              <Route path="/" element={<HomeRoute />} />
              <Route path="/inicio" element={<ProtectedRoute><Inicio /></ProtectedRoute>} />
              <Route path="/analise" element={<ProtectedRoute><MeuCaso /></ProtectedRoute>} />
              <Route path="/peticao" element={<ProtectedRoute><Petition /></ProtectedRoute>} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/historico" element={<ProtectedRoute><History /></ProtectedRoute>} />
              <Route path="/incorporar/:calculadora" element={<CalculatorEmbed />} />
              <Route path="/calculadoras/para-seu-site" element={<CalculatorPartners />} />
              <Route path="/calculadoras" element={<Calculators />} />
              <Route path="/calculadoras/correcao-monetaria-juros-lei-14905" element={<CorrecaoMonetariaLanding />} />
              <Route path="/calculadoras/correcao-monetaria-juros-lei-14905/:indice" element={<CorrecaoIndiceLanding />} />
              {CALCULADORA_SITUACOES.map(s => <Route key={s.path} path={s.path} element={<CalculadoraSituacaoLanding />} />)}
              <Route path="/calculadoras/prazo-processual" element={<PrazoProcessualLanding />} />
              <Route path="/calculadoras/validador-cpf-cnpj" element={<CpfCnpjLanding />} />
              <Route path="/calculadoras/operacoes-datas" element={<OperacoesDatasLanding />} />
              {CUSTAS_PUBLICADOS.map(t => <Route key={t.path} path={t.path} element={<CustasTribunalLanding />} />)}
              <Route path="/calculadoras/rescisao-trabalhista" element={<RescisaoTrabalhistaLanding />} />
              <Route path="/calculadoras/rescisao-trabalhista/:situacao" element={<RescisaoSituacaoLanding />} />
              <Route path="/calculadoras/pensao-alimenticia" element={<PensaoAlimenticiaLanding />} />
              <Route path="/diagnostico" element={<DiagnosticoRoute />} />
              <Route path="/jurisprudencia" element={<Jurisprudencia />} />
              <Route path="/jurisprudencia/tema/:slug" element={<JurisprudenciaTemaLanding />} />
              <Route path="/jurisprudencia/stj" element={<JurisprudenciaStj />} />
              <Route path="/jurisprudencia/stj/:id" element={<JurisprudenciaStj />} />
              <Route path="/decisao/:id" element={<DecisaoDetalhe />} />
              <Route path="/painel-advogado" element={<ProtectedRoute><LawyerDashboard /></ProtectedRoute>} />
              <Route path="/resumo-cliente" element={<ProtectedRoute><ResumoCliente /></ProtectedRoute>} />
              <Route path="/conferir-protocolo" element={<ConfiraProtocolo />} />
              <Route path="/modelos-de-minutas" element={<ModelosMinutas />} />
              <Route path="/modelos-de-minutas/:slug" element={<MinutaDetalhe />} />
              <Route path="/comparativo" element={<Comparativo />} />
              <Route path="/como-advogados-usam" element={<ComoAdvogadosUsam />} />
              <Route path="/legislacao" element={<Legislacao />} />
              <Route path="/legislacao/:norma" element={<Legislacao />} />
              <Route path="/legislacao/:norma/:artigo" element={<Legislacao />} />
              <Route path="/sobre" element={<Sobre />} />
              {/* Endereços antigos ou digitados: levam à página válida em vez do 404. */}
              <Route path="/sobre/quem-faz-o-honorifico" element={<Navigate to="/sobre" replace />} />
              <Route path="/por-que" element={<Navigate to="/comparativo" replace />} />
              <Route path="/guias" element={<GuiasIndex />} />
              <Route path="/guias/:slug" element={<GuiaPage />} />
              <Route path="/chatgpt-juridico" element={<ChatgptJuridico />} />
              <Route path="/ia-juridica" element={<ChatgptJuridico />} />
              <Route path="/planos" element={<Planos />} />
              <Route path="/planos/pagamento/:status" element={<Planos />} />
              <Route path="/conta" element={<ProtectedRoute><Conta /></ProtectedRoute>} />
              <Route path="/admin/ingestao" element={<ProtectedRoute><AdminIngestao /></ProtectedRoute>} />
              <Route path="/admin/coleta" element={<ProtectedRoute><AdminColeta /></ProtectedRoute>} />
              <Route path="/admin/revisao-juridica" element={<ProtectedRoute><AdminRevisaoJuridica /></ProtectedRoute>} />
              <Route path="/admin/depoimentos" element={<ProtectedRoute><AdminDepoimentos /></ProtectedRoute>} />
              <Route path="/mapa-do-site" element={<MapaDoSite />} />
              <Route path="/termos" element={<Termos />} />
              <Route path="/reembolso" element={<Reembolso />} />
              <Route path="/privacidade" element={<Privacidade />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </UserProfileProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
