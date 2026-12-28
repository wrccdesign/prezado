# supabase/functions

- Only admin accounts resolve plan and trial in the sandbox environment (`planEnvFor` in `_shared/rate-limit.ts`); every other account is live, because the request origin is caller-controlled.
- `decisions.privacy_status` and `privacy_checked_at` are server-only: anon/authenticated hold column-level SELECT, so client reads list columns explicitly and new columns need an explicit grant.
