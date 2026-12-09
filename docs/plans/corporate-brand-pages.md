# Corporate brand pages and the pitch to corporate groups (plan, 9th December 2026)

Status: a plan and a pitch guide. Nothing here is built, and nothing changes the build list or the feature freeze on 18th December 2026. Building waits until after launch. Approaching any corporate group waits for Steve's disclosure conversation, like all clinic outreach.

## What Steve decided (9th December 2026)

A corporate group can have a branded page and its own link that shows only its jobs, and candidates get a Company filter to find every opening from a brand in one place. This is a paid feature.

Kestrel never hides another employer's jobs from candidates on the main board, and never lets a payment change the order of search results without a visible label. Independent and corporate practices post side by side, and the board stays neutral. A partner gets a space that is its own. It does not get a quieter market.

## What exists today (checked in the code, 9th December 2026)

- **Type of employer filter** on Find jobs: Independent, Corporate, or Supplier or manufacturer (`PRACTICE_TYPES` in `lib/jobs.ts`). Every corporate group falls into the same Corporate bucket.
- **Name search.** The main search also matches the clinic or company name, and shows a link to the public page of any employer whose name matches (`findPublicClinics`).
- **Public pages** at `/clinics/<name-town>` and `/companies/<name-town>`, 1 per location, with open jobs, a logo (migration 0067), social links, "Last listed" and the running count of jobs listed.
- **Locations.** 1 owner can hold up to 25 locations, each its own clinic row with its own page, jobs and team (migration 0047). Nothing groups them under a brand name, and a large chain passes 25.
- **Apply on their own site.** Under "How people apply" on the post form, a clinic chooses "Through Kestrel" or "On our own careers page" and pastes its application address (`components/JobForm.tsx`). The job page then shows "Apply on the clinic's website", and the click is counted for the clinic (`components/ApplyLink.tsx`, `apply_click`). No tracking tag is added to the address yet.
- **Follow for new jobs.** A candidate can follow a clinic or company page and hears about its new jobs in the daily email (migration 0057). Today that is per location.
- **Hiring for more than 1.** A job can say it is hiring 1 to 5 people, sent to Google as `totalJobOpenings` (migration 0065).
- **Group pass pricing** is already set out in `docs/plans/stripe-plan.md`: $179 a month a location at Clinic pass level, $315 at Plus level, 5 live posts a location, 3 or more locations, 1 invoice. Not built yet.

## What to build (after launch, in this order)

1. **A brand above the locations.** A new brand record (name, logo, short description, website, careers page) that several locations belong to, with no 25 location cap for a brand. Kestrel links locations to a brand by hand at first, after checking the group is who it says it is (company email at the brand's own website, as "Company email confirmed" already does for suppliers). SQL on both databases with access tests.
2. **The brand page and its link**, for example `eyecarejobs.ca/companies/<brand>`. It shows only the brand's jobs, grouped or filterable by province and town, the brand's own words and logo, and links to each location's page. No other employer's jobs or sponsored tiles appear on it. The address never changes once published (as for clinic pages, migration 0062).
3. **The Company filter** on Find jobs, listing brands that have live jobs. Available to every candidate, free.
4. **Follow the brand**, so a candidate follows once and hears about any location's new jobs in the same daily email (still never more than 1 email a day).
5. **Tracking for jobs that apply on the brand's own site.** Add `utm_source=kestrel` (and the medium and campaign) to the outgoing apply address, so the brand's own applicant system shows Kestrel as the source of each applicant. Keep counting the clicks, and show the brand a monthly summary: views, apply clicks, followers.
6. **Bulk posting from the brand's system** (later, only if a brand asks): a feed of its jobs that Kestrel reads on a schedule. Every job still goes through review, the pay rule, the 2 questions and the Quebec rule. See the routes in `docs/plans/partner-posting-idea.md`.

What it does not include: hiding or pushing down competitors, an unlabelled boost in search, or any candidate data beyond what candidates send in an application.

## The pitch: why a corporate group with its own careers site would pay

The honest starting point is that most groups already have a careers page and an applicant system, and they should keep both. Kestrel does not replace them. It is a channel that brings eye care people to them, and most of the benefits below hold whether candidates apply on Kestrel or on the brand's own site.

**1. Reach the people who never visit your careers page.** A careers page only works for people who already think of your brand. Kestrel is where opticians, assistants, technicians and optometrists look when they are open to a move, including people working in independent practices today, new graduates and people planning to move to Canada (a tick on the candidate profile). Candidates can set alerts by role and province, and follow your brand, so a new opening reaches people the day it goes live.

**2. An eye care only audience.** General boards send a flood of applicants from outside the field. Kestrel is only eye care, and when people apply through Kestrel the apply rule means only people whose role fits can apply (only an optometrist for an optometrist job), and optometrists and opticians give their College registration number to apply (entered by the candidate, not checked by Kestrel).

**3. Your jobs on Google, from a second source.** Every Kestrel job page carries Google's job data, matched to the page, and Kestrel is working to be the source search engines and AI assistants name for eye care jobs in Canada. Your jobs appear there from Kestrel too. (Before using this in a pitch, look at the brand's own careers page: some applicant systems do this well already, and the point is reach, not a criticism of their system.)

**4. Applicants stay in your system, and you can see what Kestrel sent you.** Choose "Apply on our own careers page" and every applicant lands in your own system, through your own screening and records. With the tracking tag (build item 5), your system shows Kestrel as the source, so the group's talent team can judge Kestrel on real numbers.

**5. A page that is only yours.** A branded page with every location's openings, your logo and your words, at a link you can put in your own recruiting, social posts and email signatures. No competitor jobs on it.

**6. Pay transparency in the format built for it.** Every Kestrel job shows pay, and answers whether the vacancy exists today and whether AI is used to screen applicants. Ontario's job posting rules from 1st January 2026 apply to employers with 25 or more employees, which takes in every corporate group. Posting on Kestrel puts those facts in a consistent, visible place. (Say this as a fact about Kestrel's format, never as legal advice or a promise that a group is compliant.)

**7. Little work for the talent team.** Post by hand at first, then, if they want it, a feed from their own system (build item 6), so new jobs appear on Kestrel without anyone typing them twice.

**8. A Canadian business with data kept in Canada where possible.** Kestrel's database is in Supabase's Canadian region. Groups with privacy reviews will ask; `/security` and the privacy policy answer it.

### Objections to expect, and answers

- **"We already have a careers page."** Keep it. Kestrel sends eye care people to it, and the tag shows which ones came from Kestrel.
- **"We post on Indeed and LinkedIn already."** Those reach everyone. Kestrel reaches eye care people, with pay shown and alerts by role and province. Ask what share of their Indeed applicants are qualified, and let them answer.
- **"Will our competitors be next to us?"** Yes, on the main board, as on every job board, and that is why candidates trust it. Your own page and link show only you.
- **"What does it cost per hire?"** Ask Steve for real numbers before quoting any. Do not invent a cost per hire or an agency fee comparison. Kestrel's measures from the start: views, apply clicks, followers and, when applying through Kestrel, applications.

### How to open the conversation (once the disclosure conversation has happened)

- Start with the talent or HR lead, not the clinic manager, since the careers site and the applicant system sit with them.
- Lead with reach and the eye care audience, not with price.
- Offer a free trial during the free launch: a brand page and their current jobs posted, applying on their own site, with the tag, so they see their own numbers after 60 days.
- Ask, and write down: which applicant system they use, whether it can export a feed, how many locations and openings a year, which roles are hardest to fill, and which provinces.

## Name for the package

Avoid "Partner" in public wording: `docs/plans/home-page-sponsor-spots.md` notes that it implies an endorsement or relationship, which matters while the Eye Recommend separation is open. Suggested: "Brand page" for the product and "Group plan" for the price.

## Rules to keep

- No other employer's jobs are hidden from candidates, and any paid placement in search is labelled.
- Only what is public on a job page appears on a brand page. Applicant data goes only to the employer the candidate applied to.
- The brand page and Company filter work the same for every group, with no group favoured in wording or order (alphabetical in the filter).
- Nothing from Eye Recommend: no member lists, contacts or internal material, and no clinic named here from that source.
- Approaching groups waits for the disclosure conversation.
- Privacy policy and help centre updated when it is built.

## Open questions for Steve

- Pricing: the Group pass per location (already set out), a flat brand page fee on top, or one package price by number of locations.
- Whether the Company filter shows every group with live jobs, or only paying brands. Recommendation: every group, free, since it helps candidates and keeps the board neutral; the paid part is the branded page, the brand link, follow the brand and the monthly summary.
- Whether a brand can see its location managers as 1 team across locations, or keeps 1 team per location as today.
- Who in a group signs, and whether a group needs an agreement beyond the terms.
