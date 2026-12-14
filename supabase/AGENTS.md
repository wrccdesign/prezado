# Rules for this folder

- State-court Firecrawl collectors share `_shared/firecrawl-search.ts`, using the existing direct server key with v2 search and `data.web`; malformed/provider failures must throw rather than mark a court `no_index`.

- Institutional access is granted or ended only through the service-role `grant_institutional_access`/`revoke_institutional_access` functions, as dated `one_time` Escritório rows, so expiry needs no job and seat limits cannot be bypassed.
- The mail app's unsubscribe button posts to the `trial-email-unsubscribe` function with the token in the address, because the static site cannot record a POST.
- Trial email copy lives in `_shared/trial-emails.ts`; imports never send or schedule. Eligibility and orchestration stay pure/injected in `_shared/trial-email-workflow.ts`, so approved timing and exclusion rules can be tested without live delivery. Production requires durable atomic stage claims and account rechecks, never an in-memory store.
