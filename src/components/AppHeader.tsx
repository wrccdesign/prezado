import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { UserAvatar } from "@/components/UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  History, Plus, FileSignature, MessageCircle, Briefcase, User, Calculator,
  LayoutDashboard, Menu, Scale, Crown, FileText, ChevronDown, Lock,
} from "lucide-react";
import Logo from "@/components/Logo";
import { UsageSummaryCompact } from "@/components/UsageSummary";
import { TrialBanner } from "@/components/TrialBanner";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { Button } from "@/components/ui/button";
import { useFontScale, type FontScale } from "@/hooks/useFontScale";
import { useEditorialAccess } from "@/hooks/useEditorialAccess";

import { Link, useNavigate, useLocation } from "react-router-dom";

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  lawyerOnly?: boolean;
  requiresAuth?: boolean;
  hint?: string;
}

// Menu único: os mesmos rótulos com e sem login. Itens que exigem conta ficam
// visíveis com cadeado e levam ao cadastro preservando o destino.
const analiseItem: NavItem = { path: "/analise", label: "Meu caso", icon: Plus, requiresAuth: true, hint: "Documento ou situação descrita, com direitos e próximos passos." };

const publicNav: NavItem[] = [
  { path: "/calculadoras", label: "Calculadoras", icon: Calculator, hint: "Correção, prazos, rescisão, pensão e custas." },
  { path: "/jurisprudencia", label: "Jurisprudência", icon: Scale, hint: "Decisões com link para a fonte no tribunal." },
  { path: "/legislacao", label: "Legislação", icon: FileText, hint: "Constituição, códigos, CDC, OAB, Inquilinato, CP e CPP com texto oficial." },
];

// Petição fica à vista na barra principal, fora do menu Ferramentas.
const peticaoItem: NavItem = { path: "/peticao", label: "Petição", icon: FileSignature, requiresAuth: true, hint: "Monte a peça em etapas, com a fundamentação conferida." };

const toolsNav: NavItem[] = [
  { path: "/chat", label: "Chat jurídico", icon: MessageCircle, requiresAuth: true, hint: "Tire dúvidas sobre um caso já analisado." },
  { path: "/modelos-de-minutas", label: "Modelos de minutas", icon: FileText, hint: "Pontos de partida prontos para editar." },
  { path: "/painel-advogado", label: "Painel do advogado", icon: LayoutDashboard, lawyerOnly: true, requiresAuth: true, hint: "Clientes, petições e modelos do escritório." },
];

const planosItem: NavItem = { path: "/planos", label: "Planos", icon: Crown };

const accountNav: NavItem[] = [
  { path: "/conta", label: "Minha conta", icon: User },
  { path: "/historico", label: "Histórico", icon: History },
  planosItem,
];

const adminNav: NavItem[] = [
  { path: "/admin/revisao-juridica", label: "Revisão jurídica", icon: FileText },
  { path: "/admin/depoimentos", label: "Depoimentos", icon: FileText },
];


// O cabeçalho tem largura fixa em pixels e o texto cresce com o ajuste de
// acessibilidade. Com texto ampliado, os itens ficam mais juntos para caber em
// uma linha, sem quebrar o botão de cadastro.
const navItemSize = (compact?: boolean) =>
  compact
    ? "px-1.5 xl:px-2.5 text-sm after:inset-x-1.5 xl:after:inset-x-2.5"
    : "px-2 xl:px-2.5 text-sm xl:text-[0.9375rem] after:inset-x-2 xl:after:inset-x-2.5";

function NavButton({ item, active, onClick, locked, compact }: { item: NavItem; active: boolean; onClick: () => void; compact?: boolean; locked?: boolean }) {
  return (
    <Link
      to={locked ? "/auth" : item.path}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onClick();
      }}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap h-16 font-medium transition-colors duration-150 after:absolute after:bottom-0 after:h-px after:transition-colors ${navItemSize(compact)} ${
        active ? "text-cream after:bg-gold" : "text-cream/72 hover:text-cream after:bg-transparent"
      }`}
    >
      {item.label}
      {locked && <Lock className="h-3 w-3 opacity-50" aria-hidden="true" />}
    </Link>
  );
}

export function AppHeader() {
  const { signOut, user } = useAuth();
  const { isLawyer, loading, profileData } = useUserProfile();
  const accountName = (profileData?.user_id === user?.id ? profileData?.full_name : null)
    || user?.user_metadata?.full_name || user?.user_metadata?.name;
  const { isAdmin, loading: adminLoading } = useEditorialAccess();
  const showAdmin = !!user && !adminLoading && isAdmin;

  const navigate = useNavigate();
  const location = useLocation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const { scale, setScale } = useFontScale();

  const fontScaleOptions: Array<{ value: FontScale; label: string; sample: string }> = [
    { value: "default", label: "Tamanho padrão", sample: "A" },
    { value: "large", label: "Texto grande", sample: "A" },
    { value: "larger", label: "Texto maior", sample: "A" },
  ];

  const compact = scale !== "default";
  const guestButtonSize = compact ? "px-2.5 xl:px-3.5 text-sm" : "px-3 xl:px-4 text-sm xl:text-[0.9375rem]";

  const currentFontScaleLabel = fontScaleOptions.find((option) => option.value === scale)?.label ?? "Tamanho padrão";

  const fontScaleOptionsControl = (
    <div className="flex items-center gap-1" role="group" aria-label="Tamanho do texto">
      {fontScaleOptions.map((option, index) => (
        <Button
          key={option.value}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={option.label}
          aria-pressed={scale === option.value}
          title={option.label}
          onClick={() => setScale(option.value)}
          className={`min-h-11 min-w-11 text-cream hover:bg-cream/10 hover:text-cream ${
            scale === option.value ? "bg-cream/10 ring-1 ring-gold/60" : "text-cream/72"
          } ${index === 0 ? "text-xs" : index === 1 ? "text-sm" : "text-base"}`}
        >
          {option.sample}
        </Button>
      ))}
    </div>
  );

  const fontScaleMenu = (mobile = false) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {mobile ? (
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 w-full justify-between px-2 text-cream/72 hover:bg-cream/5 hover:text-cream"
            aria-label={`Ajustar tamanho do texto. Seleção atual: ${currentFontScaleLabel}`}
          >
            <span>Tamanho do texto</span>
            <span className="flex items-center gap-2 text-note text-cream/50">
              {currentFontScaleLabel.replace("Tamanho ", "")}
              <ChevronDown className="h-4 w-4" />
            </span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 text-base font-medium text-cream/72 hover:bg-cream/5 hover:text-cream"
            aria-label={`Ajustar tamanho do texto. Seleção atual: ${currentFontScaleLabel}`}
            title="Ajustar tamanho do texto"
          >
            Aa
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-navy border border-gold/12 text-cream/72">
        <p className="px-3 py-2 text-note text-cream/50">Tamanho do texto</p>
        <div className="flex items-center gap-1 px-2 pb-2">
          {fontScaleOptionsControl}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const visible = (items: NavItem[]) =>
    items.filter((i) => !i.lawyerOnly || (isLawyer && !!user));
  const tools = visible([analiseItem, ...toolsNav]);
  const primaryNav = [...publicNav, peticaoItem];
  const isActive = (path: string) => location.pathname === path;
  const groupActive = (items: NavItem[]) => items.some((i) => isActive(i.path));

  // Item bloqueado leva ao cadastro guardando o destino, para o usuário voltar
  // à página que queria depois de criar a conta.
  const isLocked = (item: NavItem) => !!item.requiresAuth && !user;
  const go = (item: NavItem) => {
    if (isLocked(item)) navigate("/auth", { state: { redirectTo: item.path } });
    else navigate(item.path);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setSheetOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setSheetOpen(false);
    navigate("/auth");
  };

  const profileBadge = (variant: "small" | "full" = "full") => {
    if (loading || !user) return null;

    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isLawyer ? "bg-gold/20 text-gold-light" : "bg-cream/10 text-cream/72"
      }`}>
        {isLawyer ? <Briefcase className="h-3 w-3" /> : <User className="h-3 w-3" />}
        {variant === "full" && <span>{isLawyer ? "Advogado" : "Cidadão"}</span>}
      </span>
    );
  };

  const dropdownContent = "w-56 bg-navy border border-gold/12 text-cream/72";
  const dropdownItem = "gap-2 text-cream/72 focus:bg-cream/10 focus:text-cream cursor-pointer";

  const toolsMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap h-16 font-medium transition-colors duration-150 after:absolute after:bottom-0 after:h-px ${navItemSize(compact)} ${
            groupActive(tools) ? "text-cream after:bg-gold" : "text-cream/72 hover:text-cream after:bg-transparent"
          }`}
        >
          Ferramentas
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={dropdownContent}>
        {tools.map((item) => (
          <DropdownMenuItem key={item.path} className={`${dropdownItem} items-start`} onClick={() => go(item)}>
            <span className="flex-1">
              <span className="block">{item.label}</span>
              {item.hint && <span className="mt-0.5 block text-xs text-cream/50">{item.hint}</span>}
            </span>
            {isLocked(item) && <Lock className="h-3 w-3 shrink-0 opacity-50" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>

    </DropdownMenu>
  );

  const accountMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`inline-flex items-center gap-1.5 h-9 px-2 rounded-md transition-colors ${
            groupActive(accountNav) ? "bg-cream/10" : "hover:bg-cream/5"
          }`}
          aria-label="Menu da conta"
        >
          <UserAvatar onDark />
          <ChevronDown className="h-3.5 w-3.5 text-cream/50" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={dropdownContent}>
        <div className="px-2 py-2">
          <div className="flex items-center gap-3 mb-2">
            <UserAvatar className="h-10 w-10" onDark />
            <div className="min-w-0">
              {accountName && <p className="truncate text-sm text-cream">{accountName}</p>}
              <p className="break-all text-xs text-cream/72">{user?.email}</p>
            </div>
          </div>
          {profileBadge("full")}
        </div>
        <DropdownMenuItem className={dropdownItem} onClick={() => navigate("/conta")}>Editar foto de perfil</DropdownMenuItem>
        <DropdownMenuSeparator className="bg-cream/10" />
        <UsageSummaryCompact />
        <DropdownMenuSeparator className="bg-cream/10" />
        {accountNav.map((item) => (
          <DropdownMenuItem key={item.path} className={dropdownItem} onClick={() => navigate(item.path)}>
            {item.label}
          </DropdownMenuItem>
        ))}
        {showAdmin && (
          <>
            <DropdownMenuSeparator className="bg-cream/10" />
            <p className="px-2 py-1.5 text-note text-cream/50">Admin</p>
            {adminNav.map((item) => (
              <DropdownMenuItem key={item.path} className={dropdownItem} onClick={() => navigate(item.path)}>
                {item.label}
              </DropdownMenuItem>
            ))}
          </>
        )}
        <DropdownMenuSeparator className="bg-cream/10" />
        <DropdownMenuItem className="gap-2 text-red-400/90 focus:bg-cream/10 focus:text-red-400 cursor-pointer" onClick={handleSignOut}>
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const guestActions = (
    <div className={`flex shrink-0 items-center ${compact ? "gap-1.5 xl:gap-2" : "gap-2"}`}>
      <button
        onClick={() => navigate("/auth")}
        className={`h-9 shrink-0 whitespace-nowrap rounded font-medium ${guestButtonSize} text-cream border border-cream/25 hover:border-cream/60 transition-colors duration-150`}
      >
        Entrar
      </button>
      <button
        onClick={() => navigate("/auth?mode=signup")}
        className={`h-9 shrink-0 whitespace-nowrap rounded font-medium ${guestButtonSize} bg-gold text-navy hover:bg-gold-light transition-colors duration-150`}
      >
        Criar conta grátis
      </button>
    </div>
  );

  const sheetSection = (items: NavItem[], label: string) => (
    <>
      <div className="text-note text-cream/50 px-2 mb-2">{label}</div>
      {items.map((item) => (
        <button
          key={item.path}
          onClick={() => { go(item); setSheetOpen(false); }}
          className={`flex items-start gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
            isActive(item.path) ? "bg-cream/10 text-cream" : "text-cream/72 hover:text-cream hover:bg-cream/5"
          }`}
        >
          <span className="flex-1 text-left">
            <span className="block">{item.label}</span>
            {item.hint && (
              <span className="mt-0.5 block text-xs font-normal leading-snug text-cream/50">{item.hint}</span>
            )}
          </span>
          {isLocked(item) && <Lock className="h-3.5 w-3.5 shrink-0 opacity-50" />}
        </button>
      ))}
    </>
  );


  return (
    <>
    <header className="sticky top-0 z-50 bg-navy border-b border-cream/10">

      <div className="container max-w-[1120px] flex h-14 sm:h-16 items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="Página inicial do Honorífico" className="flex items-center flex-shrink-0">
          <Logo className="h-8 sm:h-9" />
        </Link>

        {/* Desktop (lg+) */}
        <nav className={`hidden lg:flex items-center ${compact ? "gap-0.5 xl:gap-1" : "gap-1"}`}>
          {primaryNav.map((item) => (
            <NavButton key={item.path} item={item} active={isActive(item.path)} onClick={() => go(item)} locked={isLocked(item)} compact={compact} />
          ))}
          {toolsMenu}
          {!user && <NavButton item={planosItem} active={isActive(planosItem.path)} onClick={() => navigate(planosItem.path)} compact={compact} />}
          {fontScaleMenu()}
          <div className={`w-px h-5 shrink-0 bg-cream/15 ${compact ? "mx-1.5 xl:mx-2.5" : "mx-2 xl:mx-3"}`} />
          {user ? accountMenu : guestActions}
        </nav>

        {/* Compact navigation below desktop width */}
        <div className="flex lg:hidden items-center gap-2">
          {user ? accountMenu : profileBadge("small")}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <button className="h-9 w-9 inline-flex items-center justify-center rounded-md text-cream/72 hover:text-cream hover:bg-cream/5 transition-colors">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menu</span>
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 sm:w-80 bg-navy border-l border-gold/12 p-6 overflow-y-auto">
              <SheetHeader className="text-left">
                <SheetTitle className="flex items-center text-cream">
                  <Logo className="h-8" />
                </SheetTitle>
              </SheetHeader>
              <div className="mt-4">{profileBadge("full")}</div>
              <div className="mt-4 border-y border-cream/10 py-1">
                {fontScaleMenu(true)}
              </div>
              {user && (
                <div className="mt-3 rounded-md bg-cream/5">
                  <UsageSummaryCompact onNavigate={() => setSheetOpen(false)} />
                </div>
              )}

              <nav className="mt-6 flex flex-col gap-1">
                {sheetSection(primaryNav, "Principais")}
                <div className="mt-4" />
                {sheetSection(tools, "Ferramentas")}
                <div className="mt-4" />
                {user ? (
                  <>
                    {sheetSection(accountNav, "Conta")}
                    {showAdmin && (
                      <>
                        <div className="mt-4" />
                        {sheetSection(adminNav, "Admin")}
                      </>
                    )}
                    <div className="h-px bg-cream/10 my-3" />
                    <button onClick={handleSignOut} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium text-red-400/80 hover:text-red-400 hover:bg-cream/5 transition-colors">
                      Sair
                    </button>
                  </>
                ) : (
                  <>
                    {sheetSection([planosItem], "Conta")}
                    <div className="h-px bg-cream/10 my-3" />
                    <button onClick={() => handleNavigate("/auth")} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium text-cream/72 hover:text-cream hover:bg-cream/5 transition-colors">
                      Entrar
                    </button>
                    <button onClick={() => handleNavigate("/auth?mode=signup")} className="mt-1 flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-md text-sm font-medium bg-gold text-navy hover:bg-gold-light transition-colors">
                      Criar conta grátis
                    </button>
                  </>
                )}
              </nav>

            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>

    <PaymentTestModeBanner />
    <TrialBanner />
    </>
  );

}
