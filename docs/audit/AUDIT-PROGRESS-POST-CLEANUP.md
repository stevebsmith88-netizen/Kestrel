# Post clean up audit, progress

Branch: audit/2026-11-post-cleanup. Read only audit. Resume from the first area not done.
Started: 29th November 2026. Reach: cloud session only, no demo logins given yet, no live or demo site access verified.

| Area | Status | Notes |
| --- | --- | --- |
| 0. Baseline (install, test, build, audit, test:db, SQL twice) | done | npm test 948/948 pass. Build clean, exit 0. npm audit 0 vulnerabilities. test:db: 380/380 access tests, 83/83 walk through checks (supabase style db); plain db 380/380. Combined SQL run twice on fresh scratch db: 122 OK + 1 NOT YET (resume store, normal), schema dump after run 2 identical to run 1 (only random dump tokens differ). |
| A. Regressions (core journeys) | done | Walked on demo with fake accounts, see report section 3. Reviewer, applicants, mark filled not verified (no admin login). |
| B. Each new feature, and trying to break it | done (code and tests only) | All 10 features read in code, with their tests and database triggers. Could not click through screens (no signed in access). Findings noted: pay_history md5 salt is public in repo; clinic data export omits openings, must_haves and headline; pre-SQL guards look consistent. |
| C. Permissions and personal data, new tables and columns | done (database tests and code) | 380 access tests pass and cover every new column. candidate_profiles has only an own-row policy so a clinic cannot read it directly. Skills reach a clinic only through server code that checks share_skills. Table of who can read/write goes in the report. |
| D. Look and feel, screenshots | done | 76 images in screens-post-cleanup/. Plans page scrolls sideways on phone (PC-03). Team page fine. |
| E. Wording and rules | done | PC-01 standing promise in 3 places, PC-05 repeated sentence. |
| F. Page cache and speed | done | Cache tests pass. Slowest is clinic page rebuild 0.85 to 1.5s (PC-12). |
| G. Works before the SQL (stopped at 0059) | done (static review only) | Could not run the site against a 0059 database. Every new column read and write checked for a guard. |
| H. Things left over | done | Report section 12. |
| Report written | done | docs/audit/AUDIT-POST-CLEANUP-2026-11.md, findings PC-01 to PC-14. |

## Notes
- 29th Nov: Steve allowed fake logins on the demo only. Created demo-audit-candidate@example.com and demo-audit-clinic@example.com on demo.eyecarejobs.ca (sign up needed no email confirmation). Never touched the live site beyond public page reads.
- Timing (from this container, first byte, demo): home 0.25s, Find jobs 0.36s, Find jobs filtered 0.42s, blog 0.32s, help 0.16s, a job page 0.18s, clinic page cached 0.2s but first load after a rebuild 0.85 to 1.5s.
- Walked on demo with fake accounts: candidate profile + skills + sharing + resume upload + apply (works); clinic profile + post a job (3 openings, must-haves; 6 must-haves refused, forced 6 openings refused, valid draft saved and reloads with values); logo upload (fake image and SVG refused, wide PNG saved; 5 MB file gets generic message). NOT done: submit for review (demo asks for Stripe card), admin approval, applicants arriving, mark 1 filled, role change (no admin login).
- Sweep: 33 pages x phone/desktop screenshots in docs/audit/screens-post-cleanup/. Only horizontal scroll: /clinic/plans and /clinic/billing at 390px (table.locationsum 443px).
