import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { describe, expect, it, vi } from 'vitest';
import Auth from '@/pages/Auth';

const { signIn, signUp, resetPassword } = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn(), resetPassword: vi.fn() }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false, signIn, signUp, resetPassword, signInWithGoogle: vi.fn() }) }));
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
const open = (path = '/auth') => render(<HelmetProvider><MemoryRouter initialEntries={[path]}><Auth /></MemoryRouter></HelmetProvider>);

describe('validação antes de autenticar', () => {
  it('cadastro vazio informa campos obrigatórios sem criar conta', () => {
    open('/auth?mode=signup');
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(screen.getByText('Informe seu e-mail.')).toBeVisible();
    expect(screen.getByText('Informe sua senha.')).toBeVisible();
    expect(signUp).not.toHaveBeenCalled();
  });
  it('e-mail inválido impede entrada e o aviso desaparece ao editar', () => {
    open();
    const email = screen.getByLabelText('E-mail', { exact: true });
    fireEvent.change(email, { target: { value: 'invalido' } });
    fireEvent.change(screen.getByLabelText('Senha', { exact: true }), { target: { value: 'senha-segura' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByText('Informe um e-mail válido, como nome@exemplo.com.')).toBeVisible();
    expect(signIn).not.toHaveBeenCalled();
    fireEvent.input(email, { target: { value: 'pessoa@example.com' } });
    expect(screen.queryByText('Informe um e-mail válido, como nome@exemplo.com.')).not.toBeInTheDocument();
  });
  it('recuperação também recusa e-mail inválido antes de enviar', () => {
    open();
    fireEvent.change(screen.getByLabelText('E-mail', { exact: true }), { target: { value: 'invalido' } });
    fireEvent.click(screen.getByRole('button', { name: 'Esqueci minha senha' }));
    expect(screen.getByText('Informe um e-mail válido, como nome@exemplo.com.')).toBeVisible();
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
