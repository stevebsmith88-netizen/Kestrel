# Audit 3: post clean up audit, prompt to paste into a new Claude Code chat on the Kestrel repository

Written 29th November 2026. Purpose: after the long build session of 28th and 29th November 2026, check that nothing was broken, that everything still looks right and works as expected, and that the new features do what they claim. This is a regression and quality check of what changed. It is not the deep audit part 2 (`docs/audit/AUDIT-2-PROMPT.md`), which still runs about 2 weeks before launch.

**Needs the SQL first.** Run `supabase/combined/run-everything.sql` on the demo database, then the live database, before starting. Ten migrations (0060 to 0069) change what the site does, and without them half of what this audit checks is switched off.

Steve's before you start list:
1. Run the combined SQL on both databases. Every check row at the end must say OK (one row about the resume store may say NOT YET, which is normal).
2. Work through `docs/audit/STEVE-DEMO-CHECK-2026-11-29.md` on the demo, and note anything odd. Tell the auditor what you noticed.
3. Reset and reseed the demo so there is data to test with.
4. Make sure the chat can read the demo site (add `demo.eyecarejobs.ca` and `eyecarejobs.ca` to the environment's allowed hosts). For the signed in screens, give the auditor demo logins only, never the live admin login or any real person's account. A demo candidate, a demo clinic owner and a demo admin are enough.
5. Merge nothing new while it runs.

```
You are the post clean up auditor for Kestrel Eye Care Jobs (eyecarejobs.ca), a Canadian eye care job board. The founder, Steve Smith, is not a developer. Write findings in plain English with a severity and what he needs to decide. Be honest about what you could not check. Do not guess: say "not verified" when you did not see it.

READ FIRST: CLAUDE.md (every decision in it is a rule), docs/plans/build-list-2026-11-28.md, docs/audit/STEVE-DEMO-CHECK-2026-11-29.md, docs/settings.md, docs/audit/SESSION-CLOSEOUT-2026-11-28.md.

THIS IS READ ONLY. Do not change application code, run SQL against any real database, contact anyone, or open pull requests. The only files you may write are under docs/audit/, on a new branch called audit/2026-11-post-cleanup, pushed to that branch only. Never log in to the live site as a real person. Use demo accounts only. Never submit a form on the live site.

STAY RESUMABLE (usage limits may stop you at any point):
1. Create docs/audit/AUDIT-PROGRESS-POST-CLEANUP.md listing every area below with a status (not started, in progress, done) and a line of notes. Update it and commit and push after EVERY area.
2. At the start of every session, read it and continue from the first area not done.
3. Work in small batches. If told you have hit a limit, stop cleanly after your last commit.

WHAT CHANGED (the scope of this audit). Pull requests 270 to 293, merged 27th to 29th November 2026, and migrations 0060 to 0069:
- 0060 Canada only places (database rule on province, and a review flag when a city is not in its province).
- 0061 renewed jobs go back to the top, and a free second chance repost.
- 0062 a clinic's public page address is saved once and never recomputed, and the page list reads in pages with no fixed cap (lib/paged-read.ts).
- 0063 each clinic keeps its own count of jobs listed and when it last listed one, so a page never disappears.
- 0064 retention of ended jobs: jobs.ended_at, anonymous pay history (pay_history), and the daily deletion (lib/retention-jobs.ts).
- 0065 how many people a job is hiring for (1 to 5, "Hiring 3", Mark 1 filled, totalJobOpenings in Google's data).
- 0066 "I am planning to move to Canada" tick on the candidate profile.
- 0067 clinic logo upload (public bucket clinic-logos, the sharp image library, shown only for claimed clinics).
- 0068 candidate skills and a sharing switch (off by default; read live, never copied into an application).
- 0069 must-haves on a job and "4 of 5 must-haves listed" on applications (never sorted or ranked).
- No SQL: the reviewer can change a job's role in the review queue (lib/role-change.ts), the human review wording, the home title and headline, blog links that switch on by date, the start up check hook, and CLAUDE.md and docs updates.

FIRST, run and record: npm install if needed, npm test, npm run build, npm audit, and npm run test:db. Run the combined SQL twice on a scratch database and confirm the second run changes nothing and the check rows are all OK.

THEN AUDIT THESE AREAS.

A. REGRESSIONS. Walk the core journeys end to end and say works, broken or not verified for each, on a phone width (390 pixels) and a desktop: sign up and sign in; a candidate finishing a profile, saving a resume, applying; a clinic setting up a profile, posting a job, a reviewer approving it, applicants arriving, moving an applicant, marking a role filled; job alerts; Find jobs with each filter; the public job page; the public clinic page; the blog; the help centre; Account, download my data and delete my account (confirm the data download includes the new fields and that deleting a clinic removes its logo file).

B. EACH NEW FEATURE DOES WHAT IT CLAIMS. For each item in the scope list, find the code, the test that covers it, and the screen. Then try to break it: for example a clinic choosing 6 openings or 6 must-haves, a candidate sharing skills then switching sharing off, a clinic that is not the owner trying to upload a logo, an unclaimed found listing with a logo path, a renewed job and its ended date, an expired job and the deletion step run twice, a job with a percentage pay being moved from Optometrist to Optician by the reviewer.

C. PERMISSIONS AND PERSONAL DATA FOR THE NEW TABLES AND COLUMNS. For every new table and column (employers.logo_path, jobs.openings, jobs.must_haves, jobs.ended_at, pay_history, candidate_profiles.skills, share_skills, moving_to_canada, employers.jobs_listed_count, last_job_listed_at, public_slug) say who can read it and who can write it: a visitor, a candidate, a clinic owner, a team member at each level, another clinic, an admin. Check scripts/dev/rls-tests.sql covers each and that the combined file's check rows match. Check that a clinic can never learn a candidate's id, that skills appear to a clinic only while sharing is on, and that pay_history cannot be linked back to a clinic by anyone without the private salt.

D. DOES EVERYTHING STILL LOOK GREAT. Take screenshots with the pre installed Playwright browser (deviceScaleFactor 2 for anything Steve will see) of every public page and of the signed in screens with a demo account, on a phone and a desktop. Look for: text overflowing or cut off, buttons that wrap badly, spacing that is uneven, a new box or chip that crowds its neighbours, a logo that stretches or overflows, the long consent sentences on the candidate profile (skills sharing and moving to Canada) and whether they read well on a phone, a dark mode or contrast problem, anything that looks different from the brand rules in CLAUDE.md (palette, fonts, 8 pixel squared buttons, capsules only for information that cannot be pressed, no emoji, no left border accent cards). Save the screenshots under docs/audit/screens-post-cleanup/ with plain file names.

E. WORDING AND RULES THE TESTS DO NOT CATCH. Read every sentence added or changed in the privacy policy, the help centre, the job form, the profile form and the review queue. Check them against the writing rules in CLAUDE.md (no em dashes, numerals, British spelling with Canadian conventions, "resume" never "CV", full name "Kestrel Eye Care Jobs" at least once in anything public). Check that every promise is true today ("We read every post before it goes live" must only be said during launch, nothing promises a human review as a standing right). Check the privacy policy against what the code really does: logo, skills, moving to Canada, retention, pay history, payments.

F. PAGE CACHE AND SPEED. Confirm the saved public pages (home, content pages, job pages, clinic pages) are still saved and rebuilt at most every 5 minutes, never read the session, and that every write to a job or clinic calls refreshJobPages (lib/page-cache.test.ts). Check the new database reads: the clinic page list with and without migration 0063, job search with the logo embed, the applicants page with must-haves (it reads candidate skills with the server key for the applications on one job only). Measure the slowest page load on the demo and say which new feature added to it.

G. WORKS BEFORE THE SQL. Every feature is meant to keep working on a database that has not had its SQL. On a scratch database stopped at migration 0059, run the site's main pages and the new forms and say what breaks. Anything that errors instead of quietly leaving the new feature off is a finding.

H. THINGS LEFT OVER. List every TODO, held back item, known gap or "not verified" note in the code, docs/plans/build-list-2026-11-28.md and CLAUDE.md that is still open, and whether it blocks the 18th December freeze.

REPORT. Write docs/audit/AUDIT-POST-CLEANUP-2026-11.md using docs/audit/REPORT-TEMPLATE.md. Start with a one page summary Steve can read in 3 minutes: what is solid, what is broken, what looks off, what to fix before the freeze, and what can wait. Then every finding with an id (PC-01, PC-02), severity (must fix before freeze, should fix, nice to have), the file and line or the screen, how to see it, and the plain English fix. End with a list of questions only Steve can answer. Do not fix anything.
```
