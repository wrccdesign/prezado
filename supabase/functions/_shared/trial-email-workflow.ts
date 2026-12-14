import { renderTrialEmail, type TrialEmailDay } from './trial-emails.ts';

const DAY = 86_400_000;
export interface TrialEmailCandidate {
  trialId: string;
  userId: string;
  email: string;
  environment: string;
  startedAt: string;
  expiresAt: string;
  confirmed: boolean;
  consentedAt: string | null;
  optedOut: boolean;
  deleted: boolean;
  paid: boolean;
}

/** Only the current stage is eligible. Never catch up missed earlier emails. */
export function eligibleTrialEmail(candidate: TrialEmailCandidate, now: Date, activatedAt: Date): TrialEmailDay | null {
  const start = Date.parse(candidate.startedAt);
  const expiry = Date.parse(candidate.expiresAt);
  const consent = candidate.consentedAt ? Date.parse(candidate.consentedAt) : NaN;
  if (![start, expiry, consent, now.getTime(), activatedAt.getTime()].every(Number.isFinite)) return null;
  if (candidate.environment !== 'production' || start < activatedAt.getTime()
    || !candidate.confirmed || candidate.optedOut || candidate.deleted || candidate.paid
    || consent > now.getTime() || !candidate.trialId || !candidate.userId
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate.email)
    || now.getTime() < start || now.getTime() >= expiry) return null;
  const elapsed = now.getTime() - start;
  if (elapsed < DAY) return 1;
  if (elapsed >= 4 * DAY && elapsed < 5 * DAY) return 5;
  if (elapsed >= 6 * DAY && elapsed < 7 * DAY) return 7;
  return null;
}

export type DeliveryState = 'sent' | 'unknown';
export interface TrialEmailStore {
  /** Production adapter must atomically insert a unique (trialId, day) record. */
  claim(trialId: string, day: TrialEmailDay): Promise<boolean>;
  /** Re-read account, consent and paid access immediately before delivery. */
  current(trialId: string): Promise<TrialEmailCandidate | null>;
  finish(trialId: string, day: TrialEmailDay, state: DeliveryState, messageId?: string): Promise<void>;
}
export interface TrialEmailProvider {
  send(email: ReturnType<typeof renderTrialEmail> & { to: { email: string }[] }): Promise<{ messageId: string }>;
}

/** No provider calls in dry-run. The live adapter and scheduler are deliberately separate. */
export async function processTrialEmail(options: {
  candidate: TrialEmailCandidate;
  now: Date;
  activatedAt: Date;
  mode: 'dry-run' | 'send';
  store: TrialEmailStore;
  provider: TrialEmailProvider;
  unsubscribeUrl: string;
  /** Endpoint for the mail app's own unsubscribe button. */
  oneClickUrl?: string;
}) {
  const { candidate, now, activatedAt, store, provider } = options;
  const day = eligibleTrialEmail(candidate, now, activatedAt);
  if (!day) return { status: 'ineligible' as const };
  // Validate the payload before claiming, so malformed links cannot consume a stage.
  const email = renderTrialEmail(day, options.unsubscribeUrl, options.oneClickUrl);
  if (options.mode === 'dry-run') return { status: 'dry-run' as const, day };
  if (!await store.claim(candidate.trialId, day)) return { status: 'already-claimed' as const, day };
  // A failed read leaves the claim intact: fail closed, never send blindly.
  const current = await store.current(candidate.trialId);
  if (!current || current.userId !== candidate.userId || eligibleTrialEmail(current, now, activatedAt) !== day) {
    return { status: 'cancelled' as const, day };
  }
  try {
    const result = await provider.send({ ...email, to: [{ email: current.email }] });
    if (!result.messageId) throw new Error('Brevo não confirmou o identificador da mensagem');
    await store.finish(candidate.trialId, day, 'sent', result.messageId);
    return { status: 'sent' as const, day };
  } catch {
    // A timeout or a failed acknowledgement may mean Brevo already accepted it.
    // Keep the claim; an operator must reconcile ambiguous outcomes before retrying.
    await store.finish(candidate.trialId, day, 'unknown');
    return { status: 'unknown' as const, day };
  }
}