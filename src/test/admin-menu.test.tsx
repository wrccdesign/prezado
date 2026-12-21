import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppHeader } from '@/components/AppHeader';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const state = vi.hoisted(() => ({ user: { id: 'admin-test' } as { id: string } | null, isAdmin: false, loading: false }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: state.user, signOut: vi.fn() }) }));
vi.mock('@/contexts/UserProfileContext', () => ({ useUserProfile: () => ({ isLawyer: false, loading: false }) }));
vi.mock('@/hooks/useEditorialAccess', () => ({ useEditorialAccess: () => ({ isAdmin: state.isAdmin, loading: state.loading }) }));
vi.mock('@/hooks/useFontScale', () => ({ useFontScale: () => ({ scale: 'default', setScale: vi.fn() }) }));
vi.mock('@/components/UsageSummary', () => ({ UsageSummaryCompact: () => null }));
vi.mock('@/components/TrialBanner', () => ({ TrialBanner: () => null }));
vi.mock('@/components/PaymentTestModeBanner', () => ({ PaymentTestModeBanner: () => null }));
vi.mock('@/components/Logo', () => ({ default: () => <span>Honorífico</span> }));

afterEach(cleanup);
function openMenu() {
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><AppHeader /></MemoryRouter></QueryClientProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
}
describe('acesso administrativo no menu', () => {
  it('oferece Revisão jurídica somente ao administrador confirmado', () => {
    state.user = { id: 'admin-test' }; state.isAdmin = true; state.loading = false;
    openMenu();
    expect(screen.getByRole('button', { name: /^Revisão jurídica$/ })).toBeVisible();
    expect(screen.getByText('Admin', { exact: true })).toBeVisible();
  });
  it.each([
    ['usuário comum', { id: 'user-test' }, false, false],
    ['visitante', null, false, false],
    ['permissão ainda carregando', { id: 'admin-test' }, true, true],
  ] as const)('não oferece o acesso para %s', (_, user, isAdmin, loading) => {
    state.user = user; state.isAdmin = isAdmin; state.loading = loading;
    openMenu();
    expect(screen.queryByRole('button', { name: /^Revisão jurídica$/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Admin', { exact: true })).not.toBeInTheDocument();
  });
});
