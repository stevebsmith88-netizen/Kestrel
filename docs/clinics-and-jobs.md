# Clinics, jobs and the review queue

## How it works

1. A person signs up as a **clinic**, and sets up a clinic profile (`/clinic/profile`). The alert email they give is private and is never shown on a page.
2. They write a job at `/clinic/jobs/new`. A draft only needs a title. To **submit for review** a job needs everything, including a pay range and the two questions (existing vacancy, uses AI to screen). Pay ranges can be up to $50,000 a year wide unless the top is over $200,000. Mentioning Canadian experience is refused.
   - **Titles (10th November 2026):** a title typed in all capitals or all lowercase is tidied on save into title case (`lib/job-title.ts`): small words like "and" and "of" stay lower case, and OD, RO, CL, ECP and similar stay in capitals. A title that already mixes cases is left as written. It applies to the clinic form, the admin post and found listings. Jobs saved before this are not changed.
3. The admin sees it at `/admin/review`, with automatic flags (Canadian experience, pay range, age wording, links, email addresses or phone numbers). **Approve and publish** makes it live for 30 days. **Send back** needs a note, which the clinic sees on their dashboard.
4. Live jobs appear at `/jobs` (search and filters) and `/jobs/[id]` (with Google structured data). Expired jobs disappear from the public pages at once, because the database stops showing them.

## Rules enforced by the database (migration 0005)

- Only an admin action on the server can make a job live. A clinic can never publish its own job.
- A live or in review job cannot be edited, only closed or taken back to a draft.
- The public can read live jobs and the clinics that have them, nothing else. The alert email lives in its own private table.
- Pay range and "complete before review" rules are checked by the database as well as the form.

## Setting up

1. Run `supabase/migrations/0005_clinics_and_jobs.sql` in the Supabase SQL editor. It is safe to run twice.
2. Nothing else to set up. The same Supabase keys are used.

## Trying it

1. Sign in as the clinic test account, create the clinic profile, then post a job and submit it.
2. Sign in as the admin, open Review queue, approve it.
3. Open `/jobs` (signed out) and check the job appears, then open its page.

## Tests

`npm test` runs the job rules (pay range, Canadian experience, flags, dates, structured data).

## Keeping recruiters and spam out

Layers, none of which is perfect on its own:
1. Every clinic ticks a box confirming it hires directly and is not a recruiter, staffing agency or broker (date saved in `employers.direct_hire_confirmed_at`).
2. Every post is read by an admin before it goes live. The review queue flags agency wording ("our client", "on behalf of"), a missing website, alerts going to a free email address (gmail and similar), and a missing confirmation.
3. A clinic can have at most 10 open jobs (drafts, in review, live) at a time (migration 0009).
4. Contact details are masked, so candidates apply through Kestrel and recruiters cannot harvest clinic emails.
5. Still to add before launch: a bot check on sign up (Cloudflare Turnstile), written terms of use that ban agencies (needs a lawyer), and a "report this job" link.

## Accessibility

The target is WCAG 2.2 level AA. Done so far: a skip to main content link on every page, a two tone focus ring on everything reachable by keyboard, form hints and errors linked to their fields for screen readers, input borders at 3:1 contrast or better, text colours checked at 4.5:1 or better, body text that scales with the browser's text size setting, no motion when the visitor asks for reduced motion, and plain language throughout. Still to do: a full audit with a screen reader and an automated checker before launch, and converting the remaining fixed pixel sizes to relative sizes.

## Claim your listing

A listing we found on a clinic's own website (a seeded listing) belongs to a clinic profile with no owner and `claimed = false`. The job page shows "Found on the clinic's website, not yet claimed" with a link to `/jobs/<id>/claim`.

1. The clinic signs in with a clinic account and fills in the claim form: work email, role, and a confirmation that it may post for the clinic.
2. If the email is at the clinic's own website (free email and shared website builders do not count), we send a link there. If not, the clinic ticks a box and explains how we can confirm it, and a person checks by hand.
3. The link opens `/claim/verify`. A button, not the link itself, confirms it, so an email scanner cannot do it by accident. The link works for 2 days and only for the account that made the claim.
4. A confirmed claim waits in Admin, Claims. Approving it makes the clinic account the owner of the profile and its listings (only while `claimed` is still false, so two claims cannot both win), and emails the clinic. Declining needs a note, which is emailed.
5. A person can make up to 5 claims a day, hold one open claim per clinic, and an account that already has a clinic profile cannot take over another (they email us).

"Ask us to remove it" opens an email to hello@eyecarejobs.ca. To take a listing down, close the job from Admin or use the report flow.

To try it without a real clinic, run `docs/test-claim.sql` (a fake clinic whose website is eyecarejobs.ca, so `steve+claim@eyecarejobs.ca` counts as an address at its own website). Delete it afterwards.

Found listings are added from Admin, Found listings (see `docs/found-listings.md`). A found listing can also be taken down there.

## Field based and supplier roles

- Employers can be a clinic (independent or corporate) or a supplier or manufacturer (`practice_type` of `supplier`). Suppliers and optical labs may post if they hire directly for their own team.
- Roles: the 5 clinic roles plus Sales or territory representative, Trainer or clinical educator, Field service or equipment technician, and Account or practice development manager. The list is in `lib/jobs.ts` (`FIELD_ROLES`) and the database checks are in migration 0013. To add a role, change both.
- A job is "On site" or "Field based". A field based job must say the area covered (`territory`) and the city the person is based in, and may say what else is part of the pay (`pay_extras`, such as commission or a vehicle). The pay range is still required and shows base pay.
- Search can be limited to field based roles (`/jobs?arrangement=field`), and alerts can be set for any of the new roles.
- Not built: pricing for these roles (the Stripe step decides it), and a separate "supplier" landing page.

## Editing a live job, and posting again

- A live job can be edited from the clinic dashboard (Edit). The changes go to the review queue and the job is offline until an admin approves them, so nothing can be swapped in unchecked. The original 30 days keep running: approving a job that was already live keeps its first posting and closing dates (only a brand new job gets 30 fresh days).
- The review queue marks these with "Changes to a job that was already live since ...", so you can compare. You also get an email when a job is submitted or edited (needs `ADMIN_ALERT_EMAIL`).
- A live job cannot be saved as a draft. It can be closed.
- Closed and expired jobs have "Post again", which copies the job into a new draft (counts toward the 10 open jobs limit).
- Extending (migration 0028, `lib/job-ending.ts`): a live job in its last 7 days, or an expired one within 7 days of ending, gets an "Extend 30 days" button on the dashboard. It goes straight back up with the same wording, no review, and the closing soon reminder is reset. Free while we launch; when paid posts start, `extendJob` in `lib/clinic-actions.ts` is where it gets charged.
- 3 days before a job ends, the daily job sends "Your job closes in 3 days" (`jobEndingEmail`), linking to `/clinic/jobs/[id]/ending`. That page asks "Filled it?" with how they found the person (Kestrel, Indeed, LinkedIn, word of mouth, own website, another way), which closes the job and tells waiting applicants, or offers the 30 day extension. The answer is saved in `jobs.filled_via`, and the same question appears on the applicants page "Role filled?" form.
- Database rule: migration 0014 lets a clinic move a live job to in review (and nothing else), and still blocks any edit while it stays live, any change to the dates, and any move to live by the clinic.

## Deleting, closing and keeping records (migration 0019)

- A clinic can **delete** a job only if it was never live and has no applications. Anything else is **closed**, so candidates keep their record of applying. The database enforces this, not just the buttons. A draft or rejected job that was once live can also be closed.
- When a **live job is edited**, the wording candidates were seeing is kept in `job_versions`. The review queue lists what changed. Only the server (admin) can read these copies.
- The review queue now shows "Area covered" and "Anything else that is part of the pay", and the automatic checks (including Canadian experience) run over them. The Post a job form checks them too.
- The limit of 10 open jobs holds even if two posts arrive at the same moment.
- Deleting an account writes a row to `account_deletions` (the role, and how many jobs and applications went with it, with no names or addresses).
- **Still to decide with the lawyer (audit R5):** deleting a clinic account still removes the jobs and the applications it received from candidates' trackers, and deleting a candidate removes their applications from clinics. Candidates' own copies (title, clinic name, location) are already stored on each application, so keeping them after a clinic leaves is possible once the retention rule is agreed.

## Saves that used to fail (audit R6)

Saving a cover letter draft, a cover letter and a job template used an "upsert", which the database refuses for signed in people because it also rewrites the columns that identify the row. They now update first and add only if nothing matched (`lib/save-helpers.ts`). Replacing a letter or template with the same name also no longer counts against the limit of 5 letters and 20 templates.

## Job views and apply clicks (migration 0030, 6th November 2026)

Each job page counts 1 view per browser tab (a small script, no cookie), and the Apply button counts a click. The numbers are kept per job per day in `job_daily_stats` and shown on the clinic dashboard (each job, and the last 30 days across all jobs). Rules: only live jobs count; search engines, link previews, the clinic that owns the job and our admins are left out; nothing about the visitor is stored. Counts are guidance, not exact: someone who uses several tabs or devices is counted more than once, and a person who scripts the counting endpoint could add to a count. An apply click is not an application, so the applicant counts stay the figure to trust. The privacy policy mentions the counts. Code: `lib/job-stats.ts` (rules and tests), `lib/job-stats-data.ts`, `app/api/job-event/route.ts`, `components/JobViewBeacon.tsx`, `components/ApplyLink.tsx`. The demo seed adds sample numbers for the demo clinic's 2 live jobs.

## Canada only places: what is checked where (migration 0060, 28th November 2026)

Kestrel is Canada only for now. A job's province and a clinic's province must be 1 of the 13 provinces and territories, checked in 3 places:

1. **The website form** (`lib/jobs.ts`, `PROVINCES` in `lib/waitlist.ts`) refuses anything else with a friendly message.
2. **The database** (migration 0060: `jobs_province_canada` and `employers_province_canada`) refuses it even if a job or clinic is sent straight to the database API, for drafts and live jobs alike. A job's province may be empty (an early draft); a clinic's may not. The rules are "not valid", so rows already in the tables are left alone and only new and changed rows are checked. Quebec stays a valid province for a clinic profile, and the Quebec job rule (0040) is separate.
3. **The review queue** (`lib/place-flag.ts`, shown by `queueFlagList`) adds a soft flag when the town is not found in the place list for its province. It never blocks a post, the place list is GeoNames data and misses some small towns, and the wording says so. The flag also appears on the Slack alert and, like every flag, takes away the Approve button on Slack for that job.

Left alone on purpose: candidates and visitors outside Canada are not blocked (the blog has a moving to Canada guide, and they can only apply to Canadian jobs under the apply rule). No country or IP blocking.

## Page addresses and row limits (migration 0062, 28th November 2026, CLAUDE.md item 24)

**A clinic's public page address never changes.** `employers.public_slug` (migration 0062) holds the address, saved the first time the page is published and never worked out again (`planPublicSlugs` in `lib/clinic-pages.ts`, saved by `lib/public-slug-save.ts`, the only file that writes it). A second clinic with the same name and town gets the short id code on its own address, and the first clinic's address, links and Google record stay as they were, even if the clinic is renamed or moves. The first time the website runs after the SQL, it saves the address every live page has today, so no existing address changes. Only the website's server can write the column (a clinic's own sign in cannot), two clinics can never hold the same address, and until the SQL is run the pages use the address worked out from the name and town, as before.

**The page list reads in pages with no fixed cap** (`lib/paged-read.ts`). Supabase stops any one request at its own Max rows setting (often 1,000), and the old list asked for up to 5,000 clinics and 20,000 jobs, so a clinic past the cap could silently lose its page. The list now reads 1,000 rows at a time until there are none left, with a safety stop at 200,000 rows that reports itself instead of cutting the list short quietly. The Max rows number still helps Steve see how much room there is, but the page list no longer depends on it. Since migration 0063 each clinic also keeps its own record (`jobs_listed_count`, `last_job_listed_at`, set by a database trigger when a job first gets a posted date, never reduced), and a page exists once that count is above 0, so the list no longer reads any jobs and deleting old job posts can never remove a page (`lib/listed-columns.ts` falls back to the jobs read on a database without the SQL).

## Retention of ended jobs (migration 0064, 28th November 2026)

`jobs.ended_at` is set by the database when a job's status becomes expired (the day it was due) or closed (today) and cleared if it goes live again, so a renewed job's 2 years start again. The daily job (`lib/retention-jobs.ts`, called from `app/api/cron/daily/route.ts`) deletes up to 500 applications a day on jobs that ended more than 2 years ago, with the stored resume copy, then up to 200 job posts that ended more than 3 years ago and have no application left. Applications go with their history and the clinic's private note. Before a published, non seeded job is deleted by anyone (this job, or a clinic or account deletion), a database trigger saves its role, province, year and pay in `pay_history` with no job, clinic, town or title, and a one way fingerprint of the clinic used only to count different clinics. Since migration 0070 the fingerprint is keyed with a secret salt held in the `app_secrets` table (server only, made once inside the database, never written in the repository); rows from before that carry the label `legacy`, which counts as 1 clinic. Show that history only for a role and province with `OWN_DATA_MIN_POSTS` posts from `OWN_DATA_MIN_CLINICS` clinics. `job_payments`, passes and Stripe records are never deleted by any of this (6 years). Before the SQL is run the daily step only logs.
