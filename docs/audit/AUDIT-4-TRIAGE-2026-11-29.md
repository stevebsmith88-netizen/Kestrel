# Audit 4 (the outside view) triage, 29th November 2026

Source: the independent site review PDF (25 pages, 21 screenshots), run on 28th and 29th November 2026 by a chat with no access to the code. This file sorts every finding into what was fixed, what needs Steve's decision, what waits until after launch, and what is not a problem and why. Where the reviewer disagreed with a decision already in `CLAUDE.md`, the decision is named and left for Steve to confirm or change.

## Fixed in this pull request (small, no SQL, no new features)

| ID | What | Done |
| --- | --- | --- |
| OV-02 | "4,000+ or more" read twice for screen readers | The plus sign is hidden from screen readers, "or more" stays. |
| UX-09 | The clinic sign up page told clinics "Looking for a job?..." | A clinic now sees "Hiring? Choose I'm hiring below..." |
| CC-02 | The free launch described 3 ways | One sentence on For clinics, the home page offer and Help: "Free to post during the free launch, the first 30 to 60 days. Jobs that go live then stay up for 60 days." |
| AC-05 | Every Apply page had the same title | "Apply to [job] at [clinic] \| Kestrel Eye Care Jobs" |
| UX-03 (part) | A job could ask for a registration number after "You are ready to apply" | The job page now says, before Apply, that the job asks for the College registration number (or "not registered yet"). The rule itself is unchanged. |

## Not a problem, and why

| ID | Reviewer said | Why it is fine |
| --- | --- | --- |
| UX-01 / SP-01 (called a blocker) | Submit for review goes to a card checkout on the demo | The demo sets `FORCE_PAID_CHECKOUT=yes` on purpose, so Steve can try checkout there (CLAUDE.md, Stripe plan step 3). On the live site, during the free launch, no card is asked for (`paymentMode`, tested). **Worth one live test with a real free post when posting opens**, and the demo could say so in its banner. |
| CC-01 (waitlist wording) | "Join the waitlist" on For clinics, the jobs page and the 404 description | Correct until launch: the waitlist is the call to action before the sign up gate opens. These lines must flip at launch, so they are now on the launch copy sweep below. |
| TR-03 | Turning off marketing email also stops job alert emails | Deliberate (audit P1-51): the one Unsubscribe switch stops everything, and the alerts page says so with a "paused" note. The alerts page also says alerts do not depend on the news box ticked at sign up, which is true. Splitting it into 2 switches is a decision for Steve (below). |
| TR-04 | Found listings are reposted without the clinic's sign up | Found listings are off (`ENABLE_SEEDING`) until Steve's disclosure conversation, and are demo only. Own words, link to the clinic's page, removal on request. |
| SC-05 | No visible bot check on the demo sign up | The demo deliberately has no Turnstile keys (docs/demo-site.md). Live has them. |
| UX-06 | Slow saves on the demo | Demo project, not the live database region. Recheck on live. |
| TR-02 (address part) | No business address on the website | Steve's decision of 5th November 2026: the mailing address is in email footers only (CASL), not on the website. |

## Needs Steve's decision

| ID | The question | My lean |
| --- | --- | --- |
| UX-02 | Let a candidate apply with name, email and resume and create the account in the background (guest apply) | A real product change with privacy, consent and tracker effects, not a freeze item. After launch, once you can see where people drop off. |
| UX-04 | Drop the role lock on applying, or soften it | You decided the lock on 12th November 2026 (audit P1-55, only an optometrist can apply to an optometrist job, and so on). The job page cannot know who is looking, so the explanation appears after Quick Apply. Keep, and revisit with real data. |
| TR-01 | Lawyer review of terms, posting policy and security page, then remove the draft banners | Needs a lawyer or the paralegal answers (9 item PDF). Gate before launch. |
| TR-02 | Legal entity name, named privacy contact | Waits for the company. A named contact (for example "Steve Smith, founder") could go on Contact and Privacy now if you want one. |
| TR-03 | Split job alert emails from marketing email on the account page | Small change if you want it. CASL wise, alerts a person sets up themselves are different from news. Say yes and I will build it. |
| TR-05 | Quebec residents can sign up and pick Quebec | Quebec is on hold until French. A one line note on the profile ("Kestrel is in English for now") would be enough. |
| OV-03 | "2,000+ eye care roles a year" is labelled "Kestrel estimate" with no method | Add a one line method on Resources, or drop the figure. Your call. |
| SC-04 | security.txt for vulnerability reports | Needs a contact address. Use privacy@ or create security@? |
| OV-01 | The home page search with 0 jobs is a dead end | Before launch only. At launch there will be jobs. Until then the waitlist is the offer. |
| Supply first | Hand onboard 20 to 30 clinics before launch | Sensible, but **clinic outreach stays off until your disclosure conversation (CLAUDE.md)**, and your own contacts must stay clearly separate from Eye Recommend members. Decide after the conversation. |

## After launch (or after the freeze), in this order

1. **Word based job addresses (SE-03)** with the code at the end and a redirect from the old address. Needs care for the page cache.
2. **Closed job pages (SE-04)**: keep a closed job's page live with "This job has closed" and similar jobs, instead of Page not found. Check what happens today first (the reviewer had no expired job to test).
3. **Salary pages per role and province** (the strongest evergreen content you have), then a salary checker.
4. **Help centre split into topic pages (CC-04, PF-01)**, 11,000 words on one page today.
5. **Post a job in 3 steps with a progress bar (MO-02)**, a shorter candidate profile (MO-03), shorter job cards (VD-01, MO-01).
6. **Forms (AC-01, AC-03, UX-06)**: all errors at once next to each field, a visible save confirmation beside the button, a spinner.
7. **SEO polish**: blog titles under 60 characters (SE-01, keep the full name somewhere per the brand rule), JobPosting logo and sameAs (SE-02, the logo now exists), breadcrumb and blog schema, `llms.txt` facts aligned (SE-05, it says posts last 30 days, launch jobs last 60).
8. **Security headers (SC-01 to SC-03)**: a script and connect policy in report only mode first, HSTS includeSubDomains and preload once every subdomain is HTTPS, and limit `Access-Control-Allow-Origin: *` to the API routes.
9. **Design (AC-02, AC-04, VD-02 to VD-05, UX-05, UX-07, UX-08)**: visible filter labels, tracker words not splitting on a phone, shorter home page on phones, a 2,000 pixel skyline, the demo banner on 1 line, one Apply button on the job page, sort options (or hide it), identical role lists.
10. **New ideas (the reviewer's list)**: 2 way messaging, interview scheduling links, a student hub, French, referrals. All post launch.

## Launch copy sweep (to do when the sign up gate opens)

"Join the waitlist" and "coming soon" lines on the For clinics page, the jobs page empty state, the waitlist confirmation page and the home meta description; the live home page "every job shows its pay" line (CC-06) while there are no jobs; the live search empty state (OV-01). Add this to `docs/launch-checklist.md` when launch week starts.

## Not verified by the reviewer (and what would check it)

| Item | What is needed |
| --- | --- |
| Clinic applicants board, reviewer role change, "Mark 1 filled", the clinic Skills box | The demo admin login and a demo clinic with applicants (Steve to supply). |
| Finishing a post through Stripe checkout | One real test with Stripe's test card 4242 4242 4242 4242 on the demo (Steve). |
| Emails | The demo sends none. Send each template to a test inbox from a staging copy. |
| Lighthouse and Core Web Vitals | PageSpeed Insights on the live site once there are jobs. |
| Real screen reader, tablet | 30 minutes with VoiceOver on an iPhone, one pass on an iPad. |
| Expired job behaviour | One sample job past its date. |
| Signed in cookie flags, rate limits, password reset | Browser developer tools on live. |


## Steve's answers (29th November 2026) and what was done

- TR-03 (alerts apart from news): **yes, two switches and two links.** Built (migration 0071, `profiles.alerts_unsubscribed_at`): the account page has a separate Job alerts switch; an alert email's unsubscribe link stops alerts only, a news email's stops news only, and the unsubscribe page offers to stop everything. The news unsubscribe no longer puts alert emails on the do not email list (the gate ignores the `unsubscribed` reason for alert emails only). Old links in emails already sent keep stopping everything. Works before the SQL (falls back to the old all in one stop). Privacy policy (29th November 2026) and Help updated.
- TR-05 (Quebec note): built, on the candidate profile and the apply page setup.
- OV-03 (roles a year estimate): kept as Kestrel estimate, the Sources drop down now says it will be replaced by our own rolling 12 week count of new eye care jobs once the jobs are live.
- SC-04: `/.well-known/security.txt` added, pointing at privacy@eyecarejobs.ca and the security page. (There was no vulnerability contact before, only the security page and the breach promise.)
- UX-02 (guest apply): no. UX-04 (role lock): keep, revisit with real data. Supply first: wait for the disclosure conversation.

## Brought forward before the freeze (Steve, 29th November 2026)

- **Word based job addresses (SE-03), built, no SQL:** `/jobs/optician-victoria-bc-harbourside-optical-<id>`. The id stays at the end, so a job is found by it. The old address (id alone) and any address with out of date words redirect permanently to the right one, the job cards, sitemap, canonical address and Google data use it, and the apply, report and claim pages accept either form (`lib/job-url.ts`). Emails and dashboards still link with the id alone, which redirects.
- **Forms and accessibility polish, built, no SQL:** AC-01 (sign up lists every problem at once, each beside its own box, with the first one focused, fields marked invalid), AC-02 (filter boxes keep a visible label), AC-04 (tracker words no longer split mid word, and the steps wrap onto 2 rows on a phone). AC-03 (save confirmation near the button): the profile form already shows the confirmation beside its Save button, so no change was made; send a screenshot if it still looks wrong on a phone.
- **Skyline (VD-03, PF-04):** the repository file is already 2000 by 462 pixels, the same artwork Steve sent, so no larger file is needed. The pages now ask for it no wider than 2000 pixels.
