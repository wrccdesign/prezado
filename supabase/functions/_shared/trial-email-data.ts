import type { TrialEmailCandidate } from './trial-email-workflow.ts';
export function trialEmailCandidate(trial: any, profile: any, user: any, paid: boolean): TrialEmailCandidate {
  return { trialId: trial.id, userId: trial.user_id, email: user?.email ?? '',
    environment: trial.environment === 'live' ? 'production' : 'preview',
    startedAt: trial.current_period_start, expiresAt: trial.access_expires_at ?? trial.current_period_end,
    confirmed: !!user?.email_confirmed_at, consentedAt: profile?.trial_email_consented_at ?? null,
    optedOut: !!profile?.trial_email_opted_out_at || !['active','trialing'].includes(trial.status),
    deleted: !user || !!user.deleted_at, paid };
}
export async function tokenHash(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
}
export function newUnsubscribeToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('');
}

export function hasPaidEmailExclusion(subscriptions: any[], now: number) {
  return subscriptions.some(s => s.plan_id !== "free" && ["active","trialing","past_due"].includes(s.status) && (!(s.access_expires_at ?? s.current_period_end) || Date.parse(s.access_expires_at ?? s.current_period_end) > now));
}
