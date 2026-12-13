import { describe, expect, it, vi } from 'vitest';
import { eligibleTrialEmail, processTrialEmail, type TrialEmailCandidate, type TrialEmailStore } from '../../supabase/functions/_shared/trial-email-workflow';

const activatedAt = new Date('2026-12-13T00:00:00Z');
const startedAt = '2026-12-14T00:00:00Z';
const base: TrialEmailCandidate = {
  trialId: 'trial-a', userId: 'user-a', email: 'teste@example.com', environment: 'production',
  startedAt, expiresAt: '2026-12-21T00:00:00Z', confirmed: true,
  consentedAt: startedAt, optedOut: false, deleted: false, paid: false,
};
const at = (days: number) => new Date(Date.parse(startedAt) + days * 86_400_000);

describe('regras aprovadas dos e-mails do teste', () => {
  it.each([[0, 1], [0.999, 1], [1, null], [3.999, null], [4, 5], [4.999, 5], [5, null], [5.999, null], [6, 7], [6.999, 7], [7, null]])(
    'após %s dias seleciona apenas a etapa %s, sem recuperar etapas passadas', (days, expected) => {
      expect(eligibleTrialEmail(base, at(days as number), activatedAt)).toBe(expected);
    });
  it.each([
    { environment: 'preview' }, { startedAt: '2026-12-12T00:00:00Z' },
    { confirmed: false }, { consentedAt: null }, { optedOut: true },
    { deleted: true }, { paid: true }, { email: 'inválido' },
    { expiresAt: 'data inválida' }, { consentedAt: '2027-01-01T00:00:00Z' },
  ])('não envia quando a conta não satisfaz a regra: %j', change => {
    expect(eligibleTrialEmail({ ...base, ...change }, at(0), activatedAt)).toBeNull();
  });
  it('não envia antes do início nem depois de expirar antecipadamente', () => {
    expect(eligibleTrialEmail(base, at(-1), activatedAt)).toBeNull();
    expect(eligibleTrialEmail({ ...base, expiresAt: at(5).toISOString() }, at(6), activatedAt)).toBeNull();
  });
});

function setup() {
  const claimed = new Set<string>();
  const store: TrialEmailStore = {
    claim: vi.fn(async (id, day) => {
      const key = `${id}:${day}`;
      if (claimed.has(key)) return false;
      claimed.add(key);
      return true;
    }),
    current: vi.fn(async () => base), finish: vi.fn(async () => {}),
  };
  const provider = { send: vi.fn(async () => ({ messageId: 'simulated-message' })) };
  const options = { candidate: base, now: at(0), activatedAt, store, provider,
    unsubscribeUrl: 'https://honorifico.com.br/email/descadastro?token=simulado', mode: 'send' as const };
  return { store, provider, options };
}

describe('orquestração isolada, com provedor simulado', () => {
  it('simulação não envia nem grava uma reserva', async () => {
    const { options, store, provider } = setup();
    expect(await processTrialEmail({ ...options, mode: 'dry-run' })).toEqual({ status: 'dry-run', day: 1 });
    expect(store.claim).not.toHaveBeenCalled();
    expect(provider.send).not.toHaveBeenCalled();
  });
  it('execuções simultâneas disputam a mesma etapa e só uma envia', async () => {
    const { options, provider, store } = setup();
    const results = await Promise.all([processTrialEmail(options), processTrialEmail(options)]);
    expect(results.map(r => r.status).sort()).toEqual(['already-claimed', 'sent']);
    expect(provider.send).toHaveBeenCalledTimes(1);
    expect(store.finish).toHaveBeenCalledWith('trial-a', 1, 'sent', 'simulated-message');
  });
  it.each([{ paid: true }, { optedOut: true }, { consentedAt: null }, { deleted: true }])(
    'relê a conta antes de enviar e cancela após mudança %j', async change => {
      const { options, store, provider } = setup();
      vi.mocked(store.current).mockResolvedValue({ ...base, ...change });
      expect((await processTrialEmail(options)).status).toBe('cancelled');
      expect(provider.send).not.toHaveBeenCalled();
    });
  it('falha ambígua mantém a reserva e não provoca reenvio automático', async () => {
    const { options, provider, store } = setup();
    provider.send.mockRejectedValue(new Error('timeout'));
    expect((await processTrialEmail(options)).status).toBe('unknown');
    expect((await processTrialEmail(options)).status).toBe('already-claimed');
    expect(provider.send).toHaveBeenCalledTimes(1);
    expect(store.finish).toHaveBeenCalledWith('trial-a', 1, 'unknown');
  });
  it('falha ao consultar a conta impede envio', async () => {
    const { options, store, provider } = setup();
    vi.mocked(store.current).mockRejectedValue(new Error('indisponível'));
    await expect(processTrialEmail(options)).rejects.toThrow('indisponível');
    expect(provider.send).not.toHaveBeenCalled();
  });
  it('falha ao reservar a etapa impede envio', async () => {
    const { options, store, provider } = setup();
    vi.mocked(store.claim).mockRejectedValue(new Error('indisponível'));
    await expect(processTrialEmail(options)).rejects.toThrow('indisponível');
    expect(provider.send).not.toHaveBeenCalled();
  });
});