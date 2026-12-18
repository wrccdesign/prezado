# Editorial review tests

- Run `test-access.sql` through the privileged Lovable migration tool, never restricted psql; its exception subtransaction rolls back all fixtures, so no real accounts or editorial approvals are created.
- Editorial review uses isolated `editorial_*` tables with immutable version/source snapshots and append-only decisions through authenticated RPCs, to preserve attribution. Never infer authenticated identity from a declared reviewer name or publish on approval.
