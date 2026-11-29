# Post clean up audit, progress

Branch: audit/2026-11-post-cleanup. Read only audit. Resume from the first area not done.
Started: 29th November 2026. Reach: cloud session only, no demo logins given yet, no live or demo site access verified.

| Area | Status | Notes |
| --- | --- | --- |
| 0. Baseline (install, test, build, audit, test:db, SQL twice) | done | npm test 948/948 pass. Build clean, exit 0. npm audit 0 vulnerabilities. test:db: 380/380 access tests, 83/83 walk through checks (supabase style db); plain db 380/380. Combined SQL run twice on fresh scratch db: 122 OK + 1 NOT YET (resume store, normal), schema dump after run 2 identical to run 1 (only random dump tokens differ). |
| A. Regressions (core journeys) | not started | |
| B. Each new feature, and trying to break it | in progress | Read so far: all 10 migrations, logo, skills, must-haves, retention-jobs, paged-read, role-change, applicant actions. Still to read: openings in job form/page, place flag, public slug and clinic list, free repost, sort. Findings noted in scratch so far: pay_history salt is public in migration (PC), clinic data export misses openings/must_haves/headline. |
| C. Permissions and personal data, new tables and columns | in progress | rls tests cover every new column (380 pass). Policy on candidate_profiles is own row only. Still to do: write the who-can-read table, check team member levels for logo upload code path (owner only: confirmed in code). |
| D. Look and feel, screenshots | not started | |
| E. Wording and rules | not started | |
| F. Page cache and speed | not started | |
| G. Works before the SQL (stopped at 0059) | not started | |
| H. Things left over | not started | |
| Report written | not started | |
