# Build list, 28th November 2026

One ranked list of everything that is built but held back, decided but not built, or parked. Written after the branch audit and the session close out (see `docs/audit/BRANCH-AUDIT-2026-11-28.md` and `docs/audit/SESSION-CLOSEOUT-2026-11-28.md`). Nothing here is built yet. Steve chooses the order. When he has, the final list is folded into the "Next tasks" section of CLAUDE.md in one tidy pass.

**Sizes are Claude's rough estimates, not promises:** S is under half a day, M is 1 to 2 days, L is several days. SQL means a database change, which Steve must run on both databases, with access tests. Live site means a visitor would see a change.

**Steve's plan (CLAUDE.md item 25):** finish every feature, freeze, run audit part 2 about 2 weeks before launch, fix, clear the gates, launch. So each item is marked Before freeze or After launch.

## A. Built but held back (bring up to date as its own pull request)

These exist on branches that are kept. Each is out of date against `main`, so it is rebuilt onto current `main`, previewed on the demo, and merged only on Steve's yes.

| # | Item | What it is | Size | SQL | Live site | Notes | When |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | Renewed jobs go to the top, and a free second chance | Every extension moves a job back to the top of Newest (card says "Renewed [date]"). A clinic gets 1 free repost after a job has run 3 months with no hire marked through Kestrel. Plan: `docs/plans/renew-and-repost.md`. Branch `claude/jolly-bell-e9fpj3`. | M | Yes (`sort_at`, `free_repost_of`; 0061 on the branch) | Yes | Number is 0061 (0060 is the Canada only rule, merged). The free repost line in the posting policy and terms is held for the paralegal (not in the code). The /compare and clinic pass wording are not updated yet. Also touches help, clinic pass wording and /compare. Google `datePosted` must stay the original date. | **Before freeze (Steve decided). Built 28th November 2026, in review. Steve runs 0061 after merging.** | **Open pricing idea (Steve, 28th November 2026): "on the third month? Pay for 2, get third free?"** The built rule is a free repost once a job has run 3 months with no hire marked through Kestrel (`FREE_REPOST_AFTER_DAYS` in `lib/free-repost.ts`). Steve's idea reads as a different rule: pay for 2 months and the third is free. To confirm with Steve; nothing is charged during the free launch and paid extension pricing is not built yet, so this is a pricing decision to settle before paid launch.
| A2 | Home page title and headline, and the human review line | **Done 28th November 2026.** Title and headline merged (pull request 277). The first 10 lines of "a person reads every post before it goes live" merged (278). The rest of the post review wording is in the next pull request: For clinics, Compare, the fake jobs policy page (now policy version 2 in `docs/legal/fake-jobs-policy-versions.md`), 2 help topics, 2 lines in the clinic checklist blog post, `llms.txt`, the outreach sequence, the clinic checklist and the first week emails. Each now leaves it out or says "during launch". **Deliberately left alone:** the report promise ("a person reads every report within 2 business days", part of the fake jobs policy), the support promise ("a person at Kestrel reads everything sent here"), and the posting policy page and the terms of use ("We read every post before it goes live"), which are legal agreements clinics accept and go to the paralegal first. | S | No | Yes | Paralegal: the posting policy and terms lines. | Posting policy and terms: paralegal |
| A3 | Privacy policy lines | Age, sale of a business, linked sites, Do Not Track. Same branch. | S | No | Yes (legal text) | Goes to the paralegal first. There is no lawyer yet. | After paralegal |
| A4 | Women in optometry post | Blog post dated 8th March 2027 (International Women's Day). Branch `claude/wizardly-mayer-bed5u9`. Draft rescued at `docs/blog-drafts/women-in-optometry-global-research.md`. | S | No | Yes, on its date | Needs a photo at the top, a check that a future dated post stays hidden until its date, and Steve's read of the facts and wording. Also fits the Tuesday plan in `docs/blog.md`: 8th March 2027 is a Monday, so check the date. | Before 8th March 2027 |
| A5 | Quebec interest line in Admin numbers | A small admin only line under the gates counting people who chose Quebec, shown with the "fewer than 5" rule. Branch `claude/intelligent-hypatia-oholog`. Plan rescued at `docs/plans/quebec.md`. | S | No | Admin only | Counts only, never a name. | **On hold (Steve, 28th November 2026): Quebec waits until much later, because everything has to be reworded into French. Do not build.** |
| A6 | CASL lead check (outreach dry run) | An admin tool that checks each saved lead against the CASL conditions before anything could be sent. Branch `feature/outreach-dry-run`. Pull request 36 was closed unmerged. | M | Probably no | Admin only | The branch is from 5th November and well behind `main`, so it is rebuilt, not merged. Clinic outreach stays off until Steve's disclosure conversation, so this is useful but not urgent. | After disclosure |

## B. Decided today, not built

| # | Item | What it is | Size | SQL | Live site | Notes | When |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B1 | Clinic logo | Upload a logo, shown on the public clinic page, job page and job cards. Never before a job is approved (CLAUDE.md found listings rule: no logo until claimed). | M | Yes + storage | Yes | Needs 1 image library (resize, strip location data). That breaks "keep dependencies few", so it is Steve's call. Clinic photos need a no patients tick and an image description. Plan: `docs/plans/photos-and-skills.md`. | **Before freeze (Steve decided; image library approved)** |
| B2 | Candidate skills and the sharing switch | A shared, admin editable skills list (software, tests and equipment, dispensing and contact lens skills, languages) and 1 switch, off by default, to share skills with clinics. Skills are read live, so switching off removes them at once. | L | Yes | Yes | The existing 8 software choices stay private and are copied across with sharing off. Needs privacy policy and help drafts shown to Steve first, and the paralegal on whether Ontario's screening rules reach rule based tags. | **Before freeze (Steve decided)** |
| B3 | Must have skills on a job, and match tags | Up to 5 must haves per job. The clinic's applicant view shows "4 of 5 listed", labelled "Listed by the candidate, not verified by Kestrel". | M | Yes | Yes | Depends on B2. Existing jobs with more than 5 ticks are left alone. Applicant order stays newest first (Steve, 28th November 2026). | After B2 |
| B4 | Candidate photos | Parked by Steve on 28th November 2026. Not built for launch. | n/a | n/a | n/a | Revisit after launch. | After launch |
| B5 | Job board feed and partner outreach | A small jobs feed for partners such as Optical Prism, and the partner tracker. Strategy: `docs/marketing/job-board-syndication-and-partners.md`. Outreach drafts are not sent. | M for the feed | No | Outward | Hold Indeed, ZipRecruiter and SimplyHired until after paid launch. Nothing is sent until Steve says go and, for suppliers and buying groups, until the disclosure conversation. Steve said this may change next week. | After launch (outreach: Steve's call) |
| B6 | "I am moving to Canada" tick | A tick on the candidate profile with a planned province, and a plain note shown to clinics. Wording stays factual, with no promises about visas or licensing. Added at Steve's request, 28th November 2026. | S | Yes (1 column) | Yes | Today there is no country check at sign up and no way to say you live abroad: someone outside Canada must enter a Canadian town and province. Needs privacy policy and help drafts shown to Steve first. | Before freeze (Steve decides) |

## C. In the project guide already, not built

| # | Item (CLAUDE.md number) | What it is | Size | SQL | Live site | Notes | When |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | Canada only places (23) | A database rule so a job or clinic cannot carry a province outside Canada, plus a soft review flag when the city is not found in the province. | M | Yes (0060) | Reviewer sees a flag | Needs access tests and a line in the combined SQL file. Never blocks a post. | **Built 28th November 2026, in pull request review. Steve runs 0060 on both databases after merging.** |
| C2 | Page address lock and row limits (24) | A clinic's public page address is saved the first time its page is published and never changes (migration 0062, `employers.public_slug`), and the page list reads in pages of 1,000 with no fixed cap. | M | Yes (0062) | Indirect | **Built 28th November 2026, in review. Steve runs the combined SQL (0060, 0061 and 0062) on both databases.** Pages that are live today keep the addresses they have now. The Max rows check is no longer a blocker, but still worth doing to see how much room there is. The cheaper long term design comes with the retention builds (C3). | Before freeze |
| C3 | Retention builds (26) | Applications deleted 2 years after a job ends, job posts 3 years after they close, anonymous pay kept by year, payment records kept 6 years, and clinic pages never disappearing. | L | Yes | Indirect | **Stage 1 built 28th November 2026, in review (migration 0063):** each clinic keeps its own count of jobs ever listed and its last listed date, set by the database whenever a job goes live and never reduced, so deleting old job posts can never remove a page. The page shows "[n] jobs listed on Kestrel" and "Last listed [month year]". Stage 2 (deleting applications 2 years after a job ends, job posts after 3 years, anonymous pay by year, payments kept 6 years, policy text) is still to build. Build before audit part 2 so part 2 can test it. Privacy policy and help centre updated with Stage 2. Confirm the 6 years with an accountant. | Before freeze |
| C4 | How many people are you hiring (27) | A 1 to 5 box on the post a job form, "Hiring 3", Mark 1 filled, shown to Google as `totalJobOpenings`. | M | Yes | Yes | Pricing for extra openings stays open until paid launch. The number box can come first. Check against the fake jobs policy. | **Before freeze (Steve decided; the box first, pricing stays open)** |
| C5 | Reviewer changes the role band (item 11) | The reviewer can move a post to the right price band and the clinic pays the difference. Plus the line in the posting policy and terms. | M | Maybe | Reviewer side | Agree with the Stripe chat who builds it. | With checkout |
| C6 | Stripe: Sales and HST page, refunds (3) | The remaining checkout steps. | L | Maybe | Admin | Handled in the Stripe chat. | With checkout |
| C7 | Privacy policy payments wording (P2-08) | `docs/legal/payments-privacy-draft.md` into the live policy. | S | No | Yes | Needed before live Stripe keys. Goes to the paralegal first. | Before live Stripe |
| C8 | Admin and menu tidy (5, 9, 18) | The remaining admin review, a supplier menu and a virtual assistant menu. | M | No | Admin | The virtual assistant menu waits for C11. | Before freeze (supplier menu) |
| C9 | Clinic team page spacing (7) | Alignment on `/clinic/team`. Check whether the 28th November spacing fix already covers it. | S | No | Yes | Looks only. | Quick check |
| C10 | Tax report and QuickBooks (28) | A 1 click report for the tax office, then a QuickBooks link. | L | Maybe | Admin | After the accountant, the corporation and the HST number. | After launch |
| C11 | Virtual assistant logins (6) | On hold until Steve hires. Plan at `docs/plans/virtual-assistants.md`. | L | Yes | Admin | Skip until Steve says. | On hold |
| C12 | Slack approve from the alert (19h) | A bot token so Steve can send back or decline from Slack. | S | No | Admin | Needs Steve's Slack setup. | After launch |
| C13 | Reddit opt in posting (22) | A tick box to share a job on social media, then automatic posting. | L | Yes | Yes | Privacy policy and terms wording only when built. Reddit's API terms need checking first. | After launch |
| C14 | Home screen app and push (16), Pushover (15) | An installable app and phone alerts. | L | Yes | Yes | Privacy policy updated. | After launch |
| C15 | Resume reader improvements (2) | Each real resume that was missed becomes a test. | S each | No | Yes | Needs more sample resumes from Steve. Samples were used on 13th and 18th November. | As samples arrive |

## D. Content and housekeeping (Claude, small)

| # | Item | Size | Notes |
| --- | --- | --- | --- |
| D1 | Restore the blog links held back until the posts are out | S | **Built 28th November 2026 (in review).** All 9 held back links are back in the published post "Working in eye care in 2026" (7 sentences), and they switch on by themselves: a link to a post that is not out yet shows as plain words until that post's date in Toronto, then becomes a link within 5 minutes of the page refreshing (`blogLinkIsLive` in `lib/blog.ts`). The dates: optometrist pay 1st December 2026, independent or corporate 22nd December, who works in eye care 12th January 2027, how to become an optometrist 19th January, empty chair 26th January, is optometry a good career 12th February, attracting candidates 9th March, how to ask for a raise 20th April, why people leave 18th May. Previews show every link. The old rule in `lib/blog.test.ts` that a post may not link to a later post is replaced by: a link must point to a post that exists. Nothing to remember. |
| D2 | Check the 3 tests that fail only in the cloud sandbox (resume text, Stripe form, Turnstile) | S | They fail the same way on `main`, and GitHub's own test run passes. Probably missing environment settings here. Confirm and note it. |
| D3 | Fold the final ranked list into CLAUDE.md "Next tasks" and update the orientation prompt if the order changes | S | One tidy pass, after Steve chooses. |

## E. Steve's own tasks (not builds)

- **Launch gates:** the disclosure conversation, a lawyer, the company and accountant, the HST number, Supabase Pro with a restore test, paid Resend, Vercel Pro and the repository move.
- **Supabase "Max rows"** check on both projects (steps in `docs/audit/STEVE-NEXT-STEPS.md`). Feeds C2.
- **GitHub setting:** turn on Automatically delete head branches (Settings, General, Pull Requests).
- **Confirm in his own words** the open points in `docs/legal/eye-recommend-separation.md`.
- **Reddit and Instagram:** the live Reddit pay post and the Instagram images for the optician pay and pay summary posts still show the old figures (CLAUDE.md item 22). Edit or regenerate them.
- **Decide the ECP Connect one pager** approach, and send the Instagram boosted ads results to be recorded.
- **Run SQL on both databases** each time a build with SQL is approved, and add any new setting in both Vercel projects.
- **Launch switches (4):** the sign up gate, Google sign in, onboarding emails, last and together.

## Suggested order (Claude's recommendation, for Steve to change)

1. **Quick and safe first:** C9 (check), D2, A5 and D1.
2. **Database groundwork, one migration at a time, each previewed on the demo:** C1 (0060), then A1 (0061), then C2, then C3.
3. **The visible features:** C4's box, B1 and B2 (if Steve approves the image library), then B3.
4. **Content on its dates:** A4 before 8th March 2027, and the licensing guides already scheduled in `docs/blog.md`.
5. **Freeze, then audit part 2,** then the gates, then launch.
6. **After launch:** B5, B4, C10 to C15.

## Decisions (Steve, 28th November 2026)

1. **A1, B1, B2 and C4 all go in before the freeze.** B3 follows B2 and is confirmed once B2 is done.
2. **Image library: yes.** One image library is approved for clinic logos and photos (resize, strip location data). Candidate photos stay parked.
3. **A2, the home page title and headline: still open.** Steve asked whether it was already done. Partly: see the A2 row. He sees the wording before it goes in. It also needs a decision on sweeping "a person reads every post" from all 9 files.
4. **Freeze date: Friday 18th December 2026, confirmed by Steve on 28th November 2026.** Reasoning: the 4 approved items plus the Canada-only rule, the page address lock and the retention builds are roughly 10 to 14 working days of building, with a demo preview and Steve's check for each, and the 8th and 15th December licensing guides go out on their dates meanwhile. Audit part 2 then starts about 4th January 2027, about 2 weeks before a launch in the second half of January. Steve moves it if his gate tasks (disclosure, lawyer, company, Supabase Pro, Resend, Vercel Pro) run later.
5. **Applicant order: newest first.**
