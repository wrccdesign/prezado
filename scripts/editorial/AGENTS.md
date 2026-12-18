# Editorial review tests

- Run `test-access.sql` through the privileged Lovable migration tool, never restricted psql; its exception subtransaction rolls back all fixtures, so no real accounts or editorial approvals are created.
- Editorial review uses isolated `editorial_*` tables with immutable version/source snapshots and append-only decisions through authenticated RPCs, to preserve attribution. Never infer authenticated identity from a declared reviewer name or publish on approval.
- The private review screen reads `src/data/editorialReview.json`, regenerated only by `bun run build:editorial-review` and compared with a fresh check in tests, so the screen never shows stale evidence. A rule citing a provision outside the source capture is never registered or decided; no public page shows a review or approval mark.
- A source not read straight from the official origin carries `proveniencia` in `sources.json`, is part of the fingerprint, is shown unprompted wherever the screen shows that source and is written into the registered version; only `capture_source.py --replace-intermediary` removes it, leaving a dated record, so a reviewer never approves under an unstated provenance.
