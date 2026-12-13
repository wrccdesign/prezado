import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { UserProfileProvider } from "@/contexts/UserProfileContext";
import Auth from "./pages/Auth";
import History from "./pages/History";
import Petition from "./pages/Petition";
import Chat from "./pages/Chat";
import Calculators from "./pages/Calculators";
import CalculatorEmbed from "./pages/calculators/CalculatorEmbed";
import CalculatorPartners from "./pages/calculators/CalculatorPartners";
import CorrecaoMonetariaLanding from "./pages/calculators/CorrecaoMonetariaLanding";
import CorrecaoIndiceLanding from "./pages/calculators/CorrecaoIndiceLanding";
import CalculadoraSituacaoLanding from "./pages/calculators/CalculadoraSituacaoLanding";
import { CALCULADORA_SITUACOES } from "./seo/calculadoraSituacoes";
import PrazoProcessualLanding from "./pages/calculators/PrazoProcessualLanding";
import CpfCnpjLanding from "./pages/calculators/CpfCnpjLanding";
import OperacoesDatasLanding from "./pages/calculators/OperacoesDatasLanding";
import CustasTjspLanding from "./pages/calculators/CustasTjspLanding";
import RescisaoTrabalhistaLanding from "./pages/calculators/RescisaoTrabalhistaLanding";
import RescisaoSituacaoLanding from "./pages/calculators/RescisaoSituacaoLanding";
import PensaoAlimenticiaLanding from "./pages/calculators/PensaoAlimenticiaLanding";
import LawyerDashboard from "./pages/LawyerDashboard";
import Diagnostico from "./pages/Diagnostico";
import MeuCaso from "./pages/MeuCaso";
import Inicio from "./pages/Inicio";
import DiagnosticoLanding from "./pages/DiagnosticoLanding";

import Jurisprudencia from "./pages/Jurisprudencia";
import DecisaoDetalhe from "./pages/DecisaoDetalhe";
import JurisprudenciaTemaLanding from "./pages/JurisprudenciaTemaLanding";
import LandingPage from "./pages/LandingPage";
import AdminIngestao from "./pages/AdminIngestao";
import AdminColeta from "./pages/AdminColeta";
import Comparativo from "./pages/Comparativo";
import Legislacao from "./pages/Legislacao";
import Sobre from "./pages/Sobre";
import GuiaPage from "./pages/guias/GuiaPage";
import GuiasIndex from "./pages/guias/GuiasIndex";
import ChatgptJuridico from "./pages/ChatgptJuridico";
import Planos from "./pages/Planos";
import ModelosMinutas from "./pages/ModelosMinutas";
import MinutaDetalhe from "./pages/MinutaDetalhe";
import Conta from "./pages/Conta";
import EmailUnsubscribe from "./pages/EmailUnsubscribe";
import NotFound from "./pages/NotFound";
import Termos from "./pages/Termos";
import MapaDoSite from "./pages/MapaDoSite";
import Reembolso from "./pages/Reembolso";
import Privacidade from "./pages/Privacidade";
import ResetPassword from "./pages/ResetPassword";
import OAuthConsent from "./pages/OAuthConsent";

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
              <Route path="/calculadoras/custas-tjsp" element={<CustasTjspLanding />} />
              <Route path="/calculadoras/rescisao-trabalhista" element={<RescisaoTrabalhistaLanding />} />
              <Route path="/calculadoras/rescisao-trabalhista/:situacao" element={<RescisaoSituacaoLanding />} />
              <Route path="/calculadoras/pensao-alimenticia" element={<PensaoAlimenticiaLanding />} />
              <Route path="/diagnostico" element={<DiagnosticoRoute />} />
              <Route path="/jurisprudencia" element={<Jurisprudencia />} />
              <Route path="/jurisprudencia/tema/:slug" element={<JurisprudenciaTemaLanding />} />
              <Route path="/decisao/:id" element={<DecisaoDetalhe />} />
              <Route path="/painel-advogado" element={<ProtectedRoute><LawyerDashboard /></ProtectedRoute>} />
              <Route path="/modelos-de-minutas" element={<ModelosMinutas />} />
              <Route path="/modelos-de-minutas/:slug" element={<MinutaDetalhe />} />
              <Route path="/comparativo" element={<Comparativo />} />
              <Route path="/legislacao" element={<Legislacao />} />
              <Route path="/legislacao/:norma" element={<Legislacao />} />
              <Route path="/legislacao/:norma/:artigo" element={<Legislacao />} />
              <Route path="/sobre" element={<Sobre />} />
              <Route path="/guias" element={<GuiasIndex />} />
              <Route path="/guias/:slug" element={<GuiaPage />} />
              <Route path="/chatgpt-juridico" element={<ChatgptJuridico />} />
              <Route path="/ia-juridica" element={<ChatgptJuridico />} />
              <Route path="/planos" element={<Planos />} />
              <Route path="/planos/pagamento/:status" element={<Planos />} />
              <Route path="/conta" element={<ProtectedRoute><Conta /></ProtectedRoute>} />
              <Route path="/admin/ingestao" element={<ProtectedRoute><AdminIngestao /></ProtectedRoute>} />
              <Route path="/admin/coleta" element={<ProtectedRoute><AdminColeta /></ProtectedRoute>} />
              <Route path="/mapa-do-site" element={<MapaDoSite />} />
              <Route path="/termos" element={<Termos />} />
              <Route path="/reembolso" element={<Reembolso />} />
              <Route path="/privacidade" element={<Privacidade />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </UserProfileProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
