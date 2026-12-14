import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Auth from '@/pages/Auth';

// jsdom lacks ResizeObserver, which the checkbox primitive measures with.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
const signUp = vi.hoisted(() => vi.fn());
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false, signUp, signIn: vi.fn(), signInWithGoogle: vi.fn(), resetPassword: vi.fn() }) }));

const open = () => render(<HelmetProvider><MemoryRouter initialEntries={['/auth?mode=signup']}><Auth /></MemoryRouter></HelmetProvider>);
const fill = () => {
  fireEvent.change(screen.getByLabelText(/e-mail/i, { selector: 'input[type="email"]' }), { target: { value: 'pessoa@example.com' } });
  fireEvent.change(document.querySelector('input[type="password"]')!, { target: { value: 'senha-segura-123' } });
};

describe('opção de e-mails do teste no cadastro', () => {
  beforeEach(() => { signUp.mockReset(); signUp.mockResolvedValue({ error: null }); });
  it('começa desmarcada e o cadastro não registra consentimento sem a escolha', async () => {
    open();
    expect(screen.getByRole('checkbox', { name: /e-mails de orientação do teste de IA/ })).not.toBeChecked();
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    await waitFor(() => expect(signUp).toHaveBeenCalledWith('pessoa@example.com', 'senha-segura-123', undefined, false));
  });
  it('envia a escolha quando a pessoa marca a opção', async () => {
    open();
    fireEvent.click(screen.getByRole('checkbox', { name: /e-mails de orientação do teste de IA/ }));
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    await waitFor(() => expect(signUp).toHaveBeenCalledWith('pessoa@example.com', 'senha-segura-123', undefined, true));
  });
});
