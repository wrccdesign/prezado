import { describe, expect, it } from 'vitest';
import { renderTrialEmail, trialEmailDraft, TRIAL_EMAIL_DAYS } from '../../supabase/functions/_shared/trial-emails';

describe('prévia dos e-mails do teste', () => {
  it('leva cada dia à ação própria com atribuição, sem iniciar envio', () => {
    const paths = { 1: '/analise', 5: '/calculadoras', 7: '/planos' };
    for (const day of TRIAL_EMAIL_DAYS) {
      const url = new URL(trialEmailDraft(day).url);
      expect(url.origin).toBe('https://honorifico.com.br');
      expect(url.pathname).toBe(paths[day]);
      expect(url.searchParams.get('utm_content')).toBe(`dia-${day}`);
    }
  });
  it('usa o remetente oficial e exige descadastro no domínio próprio', () => {
    for (const day of TRIAL_EMAIL_DAYS) {
      const email = renderTrialEmail(day, 'https://honorifico.com.br/email/descadastro?token=teste');
      expect(email.sender.email).toBe('contato@honorifico.com.br');
      expect(email.htmlContent).toContain('Não receber e-mails do teste');
    }
    expect(() => renderTrialEmail(1, 'https://outro.site')).toThrow();
  });
});
