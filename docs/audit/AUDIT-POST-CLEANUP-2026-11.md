# Kestrel audit report: post clean up, 29th November 2026

Audited commit: `75875b4` (main, 28th November 2026), on branch `audit/2026-11-post-cleanup`. Run by: a read only cloud session. Scope: pull requests 270 to 296 and migrations 0060 to 0069.

**Reach, said plainly.** I could run the tests, the build, the audit tool and the database tests on a scratch database here. Steve then allowed fake logins on the demo site, so I created 2 fake accounts there (`demo-audit-candidate@example.com` and `demo-audit-clinic@example.com`) and walked the candidate and clinic screens as them. I read public pages on the demo (and timed them) and never signed in to the live site. I had no admin login, so I could not approve a job, see a clinic receive an application, or test the reviewer's role change. The demo asks for a Stripe card before a job can be sent for review, so I stopped at a saved draft. The demo's file storage host is blocked from this container, so I could not open an uploaded logo's public address. Anything I did not see is marked "not verified".

Screenshots (phone 390 px and desktop 1280 px, at double resolution) are in `docs/audit/screens-post-cleanup/`. The automatic sideways scroll check for every page is in `overflow-check.tsv` there.

---

## 1. For Steve (read this in 3 minutes)

**Overall.** The 10 new features are well built. Tests (948), the build, the security audit (0 problems) and 380 database access tests plus 83 walk through checks all pass, and the combined SQL runs twice with no change the second time. Every new column is protected by a database rule and a test, and the pre SQL fallbacks are consistent. Nothing I found stops you inviting the first users, but there is 1 promise on the site that is wider than the rule you set, and a handful of small fixes worth doing before the freeze on 18th December.

**What is solid**
- Skills sharing does what it says. A clinic cannot read a candidate profile directly, skills reach a clinic only through server code that checks the sharing switch, and the candidate's id never leaves the server.
- Hiring more than 1 person, must-haves, logo upload, planning to move to Canada and the retention deletion all behave as described. I tried to break them (6 must-haves, a forced 6 openings, a fake image, an SVG with a script in it) and each was refused with a clear message.
- Payment records survive a job being deleted. Pay history is kept without naming a job, a clinic or a town.
- Public pages are fast (about 0.15 to 0.45 seconds) and still saved pages that never read who is looking.

**What is broken or off**
1. **PC-01.** The Post a job form still says "Our team checks every post... before it goes live" with no "during launch". The terms and posting policy say the same. Your rule is that this is only said during launch.
2. **PC-02.** The kept pay record has a clinic fingerprint made with a "private salt" that is actually written in the migration file in the repository. The privacy policy says the record has "nothing that names the clinic". The table is locked to the server, so the risk is low, but the claim is not true as written.
3. **PC-03.** On a phone, the Plans and billing page (`/clinic/plans`) scrolls sideways. The payment history table runs off the right edge and cuts off the invoice column.
4. **PC-04.** A clinic's "Download my data" leaves out the new hiring number and must-haves (and the older headline), but the help page says it covers the clinic's jobs.
5. **PC-05.** The must-haves help text repeats itself ("They show on the job post. Shown on the job post.").

**Fix before the freeze:** PC-01 (the form line, which is easy), PC-02, PC-03, PC-04, PC-05. Then your answers to the questions in section 7.

**Can wait:** the small spacing and wording items (PC-06 to PC-13) and the speed note on clinic pages (PC-12), which only matters once Kestrel has hundreds of clinics.

---

## 2. Baseline results

| Check | Result |
| --- | --- |
| `npm install` | done |
| `npm test` | 948 of 948 pass |
| `npm run build` | passes, no warnings found in the log |
| `npm audit` | 0 vulnerabilities |
| `npm run test:db` | 380 of 380 access tests, 83 of 83 walk through checks, on a database that copies Supabase's habit of granting everything. A plain database also gives 380 of 380 |
| Combined SQL, run twice on a fresh scratch database | run 1 and run 2 each give 122 OK and 1 "NOT YET" (the resume store, which is normal). A schema dump after run 2 is identical to run 1 (only Postgres's random dump tokens differ) |

---

## 3. Area A, the core journeys

Phone width unless said. "Works" means I did it on the demo as a fake user. "Not verified" means I could not.

| Journey | Result |
| --- | --- |
| Sign up (candidate and clinic) | Works. No email confirmation step on the demo. |
| Sign in page, sign up page | Render on phone and desktop with no overflow. |
| Candidate: profile, role, town, skills, sharing, resume upload | Works. Skills saved (4 plus 1 software), sharing on, resume read as DOC and listed. |
| Candidate: apply | Works. The apply page lists skills as "5 listed, shared with the clinic while sharing is on. Listed by you, not verified by Kestrel". Application sent and shown under My applications. |
| Clinic: profile | Works. Page 2 goes straight to Post a job. |
| Clinic: post a job, 3 openings, 5 must-haves | Works. Saved as a draft, reloads with 3 and 5. 6 must-haves refused: "Choose up to 5 must-haves. You chose 6." Forced 6 openings refused: "Choose a number from 1 to 5. For more than 5 people, post the job again." |
| Clinic: send for review | Not verified. The demo asks for a Stripe card first. |
| Reviewer approves, applicants arrive, move an applicant, mark 1 filled, change the role | Not verified. No admin login, and my clinic has no live job. Covered by code reading and tests only (section 4). |
| Job alerts page, Saved jobs, Account page | Render with no overflow. Not clicked through. |
| Find jobs with each filter | Not verified one by one. The main page and `?province=Ontario` load in 0.36 to 0.43 seconds. |
| Public job page, public clinic page, company page | Render and look right on both sizes. The clinic page shows "3 jobs listed on Kestrel" and "Last listed November 2026", so migration 0063 is live on the demo. |
| Blog, help centre, resources, compare, privacy, terms, contact | Load on both sizes. No sideways scroll on any page. |
| Download my data | Code reviewed, not downloaded (see PC-04). The new candidate fields (moving, skills, sharing) are included. |
| Delete my account and a clinic's logo file | Code reviewed: `deleteAccount` removes each location's logo file before deleting. Not run, so I did not delete the fake accounts. |

---

## 4. Area B, each feature

| Feature | Code | Tests | Screen | Tried to break it |
| --- | --- | --- | --- | --- |
| 0060 Canada only places | `place-flag.ts`, `review-queue.ts`, constraint in migration | `place-flag.test.ts`, 5 rows in `rls-tests.sql` | Not seen (needs the review queue) | The database refuses a province outside the 13 and still allows Quebec for a profile. The flag never blocks a post. |
| 0061 Renewed jobs, free second chance | `renewed.ts`, `free-repost*.ts`, `repostJob` | `free-repost.test.ts`, `job-sort.test.ts` | Not seen | A clinic cannot set the marker (no grant), a unique index allows 1 free copy, and a free copy is not eligible for another. Free only for the same role. |
| 0062 Saved page address | `planPublicSlugs`, `savePublicSlugs` | `clinic-pages.test.ts`, 10 rows | Clinic pages load | Two clinics cannot share an address (unique index). A taken address gets an id code. |
| 0063 Listing record | database trigger, `listedSummary` | 8 rows, including "extending never counts again" and "deleting never lowers it" | Seen on the demo clinic page | A draft does not count. A clinic cannot write the count. |
| 0064 Retention and pay history | `retention-jobs.ts`, 2 triggers | `retention-jobs.test.ts` (includes "running it twice changes nothing more" and "before the SQL it deletes nothing"), 12 rows | Nothing to see until about November 2028 | A renewed job loses its ended date so its 2 years restart. Applications go first, the job post goes after. Payments are `on delete set null`, so they survive. See PC-02. |
| 0065 Hiring more than 1 | `jobs.ts`, `fillOneOpening`, `JobForm.tsx` | `openings.test.ts`, 8 rows | Seen on the form | 6 refused, 0 refused. A clinic cannot change openings on a live job (a trigger compares the whole row). "Mark 1 filled" only works on a live job with 2 or more left and uses a compare and set, so a double click cannot take 2 off. |
| 0066 Moving to Canada | `candidate-prefs.ts`, `moving-columns.ts` | `candidate-prefs.test.ts`, 7 rows | Seen on the profile | Private to the candidate, copied into the application only at apply time. |
| 0067 Clinic logo | `clinic-logo.ts`, `clinic-logo-actions.ts` | `clinic-logo.test.ts`, 6 rows | Upload card seen. Public display not verified (storage host blocked, and demo sample clinics have no logos). | A text file named .png and an SVG with a script were refused. A wide PNG saved. Only the owner can upload (checked in code, `level !== "owner"`). A clinic cannot write another clinic's path (no grant). An unclaimed listing never shows a logo (`shownLogoPath`). The picture is re saved as WebP, so nothing from the original file is kept. A 5 MB file gets a generic message (PC-11). |
| 0068 Skills and sharing | `skills.ts`, `applicant-skills.ts` | `skills.test.ts`, 4 rows | Seen on the profile and the apply page | Sharing off returns nothing (`sharedSkillsFrom` needs `share_skills === true`). Read live, so switching off removes them at once. I could not view the clinic's side (no live application to my clinic). |
| 0069 Must-haves | `must-haves.ts`, `applicant-skills.ts` | `must-haves.test.ts`, 6 rows | Seen on the form | 6 refused. Languages are not offered. A candidate who did not share shows "Skills not shared", never "0 of 5". Nothing sorts or ranks. |
| No SQL: reviewer changes the role | `role-change.ts`, `changeRoleNow` | `role-change.test.ts` | Not seen | An optometrist job with percentage pay or a daily rate cannot become another role (refused with a plain message). A higher price goes back to the clinic and charges nothing. A charged job is refused. See PC-10. |

---

## 5. Area C, who can read and write each new item

"Server" means the website using its private key. A clinic cannot use that key. All rows below are covered by tests in `scripts/dev/rls-tests.sql`, and the combined file's check rows match (122 OK).

| Item | Visitor | Candidate | Clinic owner | Team member (edit / view only) | Another clinic | Admin |
| --- | --- | --- | --- | --- | --- | --- |
| `employers.logo_path` | reads (public) | reads | reads, cannot write (the website writes it, owner only) | reads, cannot upload (code refuses) | reads, cannot write | via server |
| `jobs.openings`, `jobs.must_haves` | reads | reads | writes on its own draft only (live and in review are locked by a trigger) | edit level as the owner. View only cannot edit jobs (existing jobs rule, no new column test for this level) | cannot write | via server |
| `jobs.ended_at` | no | no | cannot write. Read not tested | cannot write | cannot write | via server |
| `jobs.sort_at` | reads | reads | reads | reads | reads | via server |
| `jobs.free_repost_of` | no | not tested for read | cannot write | cannot write | cannot write | via server |
| `pay_history` | no | no | no | no | no | server only |
| `candidate_profiles.skills`, `share_skills`, `moving_to_canada` | no | reads and writes only their own row | no (own sign in sees nothing) | no | no | server only |
| `employers.jobs_listed_count`, `last_job_listed_at` | no | no | reads own row, cannot write | reads (team) | no | server only |
| `employers.public_slug` | no | no | reads own row, cannot write | reads (team) | no | server only |

**Can a clinic learn a candidate's id?** Pre existing and not new: a clinic's own sign in can read `applications.candidate_id` for applications to its own jobs (table grant from migration 0006, and one clinic action reads it). It is a random id, and it opens nothing, because `candidate_profiles` allows only the candidate's own row. Skills and the moving tick cannot be reached with it. Informational (PC-14).

**Do skills appear to a clinic only while sharing is on?** Yes, by code (`sharedSkillsFrom`). The reading path uses the server key for the applications on 1 job only, after the page has loaded those applications with the clinic's own sign in. I confirmed that by reading the code and tests, not by seeing a clinic's screen.

**Can `pay_history` be linked back to a clinic by someone without the private salt?** The table itself is locked to the server. But the salt is not private: see PC-02.

---

## 6. Findings

Severity: must fix before freeze, should fix, nice to have.

| ID | Severity | Finding | Where and how to see it | Plain English fix |
| --- | --- | --- | --- | --- |
| PC-01 | **Must fix before freeze** (the form line); **Needs Steve** (terms and posting policy) | A standing promise that a person reads every post, without "during launch". | `components/JobForm.tsx:348` ("Our team checks every post, usually within 1 business day, before it goes live"), `app/terms/page.tsx:64` ("We read each post before it goes live"), `app/posting-policy/page.tsx:35` ("We read every post before it goes live"). Everything else, including the help page, says "during launch". | Change the form line to start "During launch,". The terms and posting policy are legal documents with the paralegal questions still open, so word them once Steve confirms. |
| PC-02 | **Should fix** (before real clinics leave) | The pay history's "private salt" is a fixed phrase written in `supabase/migrations/0064...sql`, and md5 is not a keyed hash. Anyone who has the repository can recompute a clinic's fingerprint from a clinic id. The table is server only, so this is not a leak today, but it breaks the stated rule ("cannot be turned back into a clinic by anyone without the salt") and the privacy policy's "nothing that names the clinic". | Migration 0064, function `keep_pay_history`. The trigger is already live on both databases. | A small new migration that uses a keyed hash with a secret stored in the database settings, not in the repository. Or drop the fingerprint and count clinics a different way. Either way, soften the policy line to "nothing that names the clinic, the job or anyone who applied". |
| PC-03 | **Should fix** | Sideways scroll on a phone. The Payment history table is wider than the screen (443 px on 390 px) and the Invoice column is cut off. Same table on `/clinic/billing`. | `/clinic/plans` and `/clinic/billing` at 390 px. Screenshot: `clinic-plans-phone.jpg`. Class `.locationsum`. | Let that table scroll inside its own box, or stack each payment as a card on narrow screens. |
| PC-04 | **Should fix** | A clinic's data download leaves out the new hiring number, must-haves and the older headline. The help page says it covers the clinic's jobs. | `lib/data-export.ts`, the `jobs` select (around line 125). | Add `headline, openings, must_haves` to that list, and add them to the export test. |
| PC-05 | **Should fix** (trivial) | The must-haves help text says "They show on the job post. Shown on the job post." | Post a job, Must-haves. `components/JobForm.tsx` plus `MUST_HAVES_NOTE` in `lib/must-haves.ts`. | Take "They show on the job post." out of the form line. |
| PC-06 | Nice to have | The two long consent sentences read fine, but each sits tight against what follows (the "What else would you consider?" heading under the moving tick, and the Save button under the skills tick). The skills sentence also mixes "I" and "the candidate" ("Listed by the candidate, not verified by Kestrel"). | Profile, phone. Screenshots `candidate-moving-tick-phone.jpg`, `candidate-share-skills-tick-phone.jpg`. | Add a gap under each tick. Move "Listed by the candidate, not verified by Kestrel" into the help line under it. Each sentence is about 40 words; splitting into a short tick label and a help line would read lighter on a phone. |
| PC-07 | Nice to have | The Skills box a clinic sees on an application uses a class (`.skillsbox`) that has no style, so it may not look like a box. Not seen on screen. | `app/clinic/applications/[id]/page.tsx`, `app/globals.css` (no rule). | Give it the same card look as the other detail boxes, then look at it on the demo once a clinic has an application. |
| PC-08 | Nice to have | A candidate who switched sharing on but ticked nothing is told "Skills not shared" on the applicants list, which is slightly off. | `lib/must-haves.ts` `matchMustHaves`. | Say "No skills listed" when sharing is on and the list is empty. |
| PC-09 | Nice to have | The first page build after the SQL saves every published clinic's address one at a time, inside that page request. With a few clinics that is fine. With hundreds, that first visitor could wait. | `lib/public-slug-save.ts`. Both databases are already past this point, so it only matters for a new database. | Nothing now. If a new database is ever started, save the addresses in the daily job. |
| PC-10 | Nice to have | When a reviewer changes a role, the title is rebuilt from the role and the clinic's own "Level" prefix (Lead, Senior, Associate) is dropped. A field or supplier job moved to a store role keeps its territory. | `lib/job-approval.ts` `changeRoleNow`. Not seen on screen. | Keep the Level prefix, and refuse a change to or from a field based role with a plain message. |
| PC-11 | Nice to have | A logo over about 4.4 MB gets "We couldn't send that just now. Your answers are still on this page, so please try again" instead of "too big". The specific message only shows between 4 MB and 4.4 MB. | `next.config` `bodySizeLimit: "4.4mb"`, `lib/clinic-logo-actions.ts`. Tried with a 5 MB file. | Tell people the limit up front (the help line already does) and let the generic message say "That file is too big" for upload forms. |
| PC-12 | Nice to have (speed) | Clinic and company pages read the whole clinic list (employers, saved addresses) twice for every rebuild (once for the title, once for the page). On the demo, a first visit after a rebuild took 0.85 to 1.5 seconds against about 0.2 seconds when saved. This comes from 0062 and 0063. It is fine now and grows with the number of clinics. | `lib/public-clinics.ts` `listPublicClinics`. Timed from this container on the demo. | Keep the list for 1 or 2 minutes in memory. Revisit when Kestrel passes about 500 clinics. |
| PC-13 | Nice to have | Planned wording line (e) in the build list C5, "the role must match the person hired", is not in the posting policy or terms yet. | `docs/plans/build-list-2026-11-28.md` row C5. | Goes to the paralegal with the other questions. |
| PC-14 | Informational | A clinic's own sign in can read an applicant's id (see section 5). | Table grant, migration 0006. | No action needed now. Worth a line in the lawyer pack. |

---

## 7. Questions only Steve can answer

1. **PC-01.** How should the terms and posting policy say it? Options: "During launch, we read every post before it goes live", or drop the promise and keep the posting policy's right to remove a post later. The paralegal list already holds this question.
2. **PC-02.** Do you want a secret salt (stored in Supabase, never in the repository) or no clinic fingerprint at all? Without a fingerprint, the "10 posts from 3 clinics" rule cannot count old deleted jobs.
3. Can you send me an admin demo login? Then I can finish the checks I could not: the reviewer changing a role, approving the fake job, the "Mark 1 filled" button, the clinic's Skills box and match tag, and the logo on the public page.
4. **Pay history and privacy policy:** is it right to say in the policy that the pay record is kept for good even when a clinic deletes its account? That is what the database does today.
5. Should the 2 fake accounts I made on the demo (and the fake application, draft job and logo) stay or be removed? I left them, because deleting an account is a destructive action on your demo.

---

## 8. Area D: look and feel

- **Brand rules.** No emoji, no left border accent cards, buttons are squared at 8 px, and capsules appear only on non pressable information (job facts, status). Fonts and palette match CLAUDE.md. The new logo style uses an 8 px radius and `object-fit: contain` on white, so a wide logo cannot stretch (I confirmed the saved logo is a WebP resized to fit inside a square, not seen on a card).
- **Sideways scroll.** None on 33 public and signed in pages at 390 px, except `/clinic/plans` and `/clinic/billing` (PC-03). `/resources` has a table that scrolls inside its own box, which is fine.
- **Clinic team page** (`/clinic/team`). Looked at on a phone: the owner card, the invite form and the two choice cards share the same inset and spacing. It looks right. Steve can mark build list item C9 as done.
- **New boxes on a phone.** The hiring number, must-haves, skills and logo upload card all fit within the screen.
- **Dark mode.** The stylesheet has no dark theme, so a phone set to dark mode sees the light site. That is consistent and nothing is unreadable, but it is a choice to confirm if you want a dark theme later.
- **Not verified visually:** the Hiring chip on a card (no demo job has more than 1 opening), a logo on a card or job page, the clinic's Skills box and match tag.

## 9. Area E: wording

- Privacy policy: the logo, skills, moving, retention and payment lines match what the code does. Two phrases to adjust: PC-02 and the logo line is accurate ("delete it when the owner removes it or deletes the account", confirmed in code).
- Help centre: the new topics (skills, moving, logo, must-haves, hiring more than 1, free repost) match the screens I saw. The data download topic is wider than the clinic export (PC-04).
- Writing rules: the test suite enforces dashes, spelled out numbers and banned words, and it passes. By reading I found no "CV", no em dashes, no American spellings in the new text. "Must-have" with a hyphen is a compound word, not punctuation.
- Promises: see PC-01. The report a job promise ("A person reads every report within 2 business days") is your chosen fake jobs policy and stays.
- Full name: the new public text uses "Kestrel" after the page already names Kestrel Eye Care Jobs. Not checked sentence by sentence.

## 10. Area F: page cache and speed

- All 20 saved pages still have `force-static` and a 5 minute rebuild, and none reads the session (checked by `lib/page-cache.test.ts`, which passes). Every new write path calls `refreshJobPages` (logo upload and removal, "Mark 1 filled", role change, retention deletion), and the 1 exemption (`public-slug-save.ts`) writes only the address.
- Slowest page loads on the demo (from this container, first byte, middle of 3): Find jobs filtered 0.42 to 0.43 s, Find jobs 0.36 s, blog 0.32 s, home 0.25 s, clinic page 0.2 s saved but 0.85 to 1.5 s on the first visit after a rebuild. The slowest is the clinic page rebuild (PC-12). Find jobs now adds the logo to its embedded clinic read, and I saw no slowdown from it. I did not measure the applicants page with must-haves (it needs a clinic with applications).
- Search with and without migrations 0063: code reviewed, both paths exist. Not timed.

## 11. Area G: works before the SQL

I could not run the site against a database stopped at 0059 (no sign in or REST service here). Instead I searched the code for every read and write of the 14 new columns and tables, and checked each sits behind a ready check (`logoReady`, `skillsReady`, `movingReady`, `openingsColumnReady`, `mustHavesColumnReady`, `sortColumnReady`, `publicSlugReady`, `listedColumnsReady`) or fails quietly. Job saves strip missing columns (`fitExpected`). The daily deletion reports an error and deletes nothing. Onboarding email and admin numbers reads of `moving_to_canada` ignore the error. I found nothing that errors out. This is a code check, not a live test, and I did not find any other database to test against.

## 12. Area H: left over

| Item | Source | Blocks the 18th December freeze? |
| --- | --- | --- |
| Paralegal questions: Ontario rules for tags, free repost sentence, "We read every post", payments wording (P2-08) | CLAUDE.md | The wording of "We read every post" does (PC-01). P2-08 blocks live Stripe keys, not the freeze. |
| C5 line (e) in the posting policy and terms | build list | No (PC-13) |
| C6 and C7 Stripe sales and HST page, refunds, payments privacy wording | build list | No, with checkout |
| C8 supplier menu (parked, optional) and C9 team page (looks fine, see section 8) | build list | No |
| A5 Quebec interest line in Admin numbers | build list | Not blocking |
| Decision 3: sweep "a person reads every post" from all 9 files | build list | Yes, partly done (PC-01 is the rest) |
| C11 to C15 (virtual assistant, Slack approve, Reddit opt in, home screen app, resume reader improvements) | build list | No, after launch |
| Steve's own tasks (Supabase Max rows check, GitHub branch setting, Eye Recommend confirmations, Reddit and Instagram old figures, launch gates and switches) | build list section E | Launch gates, not the freeze |
| No `TODO` or `FIXME` comments in the code (only 2 placeholder strings that look like them) | search | No |

## 13. What was not audited, and why

- The live site (not signed in, by design) and any Supabase, Vercel or Stripe dashboard.
- Reviewer approval, the clinic seeing applications, Mark 1 filled, the reviewer role change, and the Skills box on a clinic's screen: no admin login and no live job on my fake clinic.
- The public address of an uploaded logo (storage host blocked here).
- Delete my account and download my data were read in code but not run.
- The 5 pull requests of blog and content changes (links that switch on by date) beyond the passing blog tests.
- Search engine data (JSON-LD) in a browser. The `totalJobOpenings` field is in the code and covered by a test; I did not look at a live page's source.
