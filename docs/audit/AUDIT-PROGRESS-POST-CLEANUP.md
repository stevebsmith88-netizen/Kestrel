# Post clean up audit, progress

Branch: audit/2026-11-post-cleanup. Read only audit. Resume from the first area not done.
Started: 29th November 2026. Reach: cloud session only, no demo logins given yet, no live or demo site access verified.

| Area | Status | Notes |
| --- | --- | --- |
| 0. Baseline (install, test, build, audit, test:db, SQL twice) | done | npm test 948/948 pass. Build clean, exit 0. npm audit 0 vulnerabilities. test:db: 380/380 access tests, 83/83 walk through checks (supabase style db); plain db 380/380. Combined SQL run twice on fresh scratch db: 122 OK + 1 NOT YET (resume store, normal), schema dump after run 2 identical to run 1 (only random dump tokens differ). |
| A. Regressions (core journeys) | not started | |
| B. Each new feature, and trying to break it | done (code and tests only) | All 10 features read in code, with their tests and database triggers. Could not click through screens (no signed in access). Findings noted: pay_history md5 salt is public in repo; clinic data export omits openings, must_haves and headline; pre-SQL guards look consistent. |
| C. Permissions and personal data, new tables and columns | done (database tests and code) | 380 access tests pass and cover every new column. candidate_profiles has only an own-row policy so a clinic cannot read it directly. Skills reach a clinic only through server code that checks share_skills. Table of who can read/write goes in the report. |
| D. Look and feel, screenshots | not started | |
| E. Wording and rules | not started | |
| F. Page cache and speed | not started | |
| G. Works before the SQL (stopped at 0059) | partly done (static review only) | Could not run the site against a scratch database: only a fake REST server exists, no PostgREST or sign in. Instead grepped every read and write of each new column and checked it sits behind a ready check. |
| H. Things left over | not started | |
| Report written | not started | |
