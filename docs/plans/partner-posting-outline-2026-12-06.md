# Buying group partnership outline (6th December 2026)

Status: a talking outline for Steve, for use only if the disclosure conversation goes well. Nothing is built. Clinic outreach and publishing found listings stay off until Steve confirms that conversation has happened, and no new feature merges after Friday 18th December 2026 (freeze), so any build here comes after launch and audit part 2.

This builds on `docs/plans/partner-posting-idea.md` (17th November 2026), which holds the 3 routes and the rules to keep. Read that first. This file adds the reach and search reasoning, the gaps to close, and a short sequence.

## What the partnership is

Buying groups (Steve named Eye Recommend, OSI and The Optical Group) post jobs for their members. With a clinic's opt in, a job a member posts with its group is also posted on Kestrel Eye Care Jobs. Each group gets the same terms and the same wording, and a clinic never needs to enter the job twice.

Whether The Optical Group has a member job board is not confirmed. A look at their public site would settle it. If they have none, Kestrel fills a gap for them, which makes them the natural first partner.

## What members gain

- **Candidates who never visit the group's board.** A cross posted job appears in Kestrel's daily job alert emails, on clinic follows, in saved jobs, and on the role and province pages at `/eye-care-jobs`.
- **A second route into Google for Jobs and AI assistants.** Every Kestrel job carries `JobPosting` data that matches the visible page, so it can be picked up in job results and named by assistants.
- **A public clinic page.** Each cross posted job builds the clinic's page at `/clinics/<name-town>`, with "Last listed" and the count of jobs listed, so candidates see how active the clinic is.
- **No extra work.** The member posts once, on the group's form.

## How honest to be about the search benefit

- Google groups identical jobs and shows 1 version as the main result. If the group's own page has more authority, its copy leads and Kestrel's sits underneath. Cross posting does not guarantee a second top result.
- Kestrel is pre launch with little search history. For the first months, the gain is the candidate pool and the alerts, not rankings. Search strength builds as Kestrel's traffic does.
- Where the application goes matters. If the imported job sends candidates back to the group's page, Kestrel sends traffic away. If Kestrel takes the application, the clinic needs to know where it lands. This is a term to settle with each group.

**What to promise a group:** more reach for its members, today. Do not promise rankings.

## How to make the search side work

- Each cross posted job is a full Kestrel page with pay, place and clinic details matching its structured data, never a thin link to the original.
- A small "Also posted via [group]" line gives the group credit. Do not point a canonical tag away from Kestrel.
- Members' jobs stay under the rules every Kestrel job follows (below).

## Gaps to close before any build

- **Kestrel's posting rules must be met.** Pay inside the range rules (optometrist percentage pay needs expected earnings in dollars), the existing vacancy answer, the AI screening answer, no "Canadian experience" wording, Quebec jobs refused. A job from another board will not carry these. Either the group's form collects them, or imports wait as drafts for the clinic to complete. The rules are not relaxed for partners.
- **Consent.** The clinic opts in, job by job. Contact for outreach is a separate tick, off by default, with its own wording (CASL does not treat posting on a third party site as consent).
- **Revenue.** A free cross post could replace a $59 to $99 paid post. The terms need a clear model, for example free syndicated listings with paid upgrades, or a fee paid by the group. Decide this before the conversation, not after.
- **No scraping.** The group supplies the jobs by agreement. Reading a group's pages without that agreement stays off, per `CLAUDE.md`.
- **Written exceptions.** Eye Recommend data stays out unless Steve agrees. Each group's yes is its own written exception in `CLAUDE.md` under Separation from Eye Recommend, with the date. The terms are the same for every group, as with the buying group blog post and the directory.
- **Steve's employer.** Steve works full time at Eye Recommend. A commercial deal between Kestrel and Eye Recommend needs Eye Recommend's written agreement, and it belongs inside the disclosure conversation, not before it.
- **Policies.** The privacy policy and terms name the source of these posts. The paralegal sees the wording first (no lawyer yet).

## Build routes (from the idea file, simplest first)

1. **Pre filled link.** The group's tick box opens Kestrel's post a job form with details filled in. The clinic signs in and submits. Nothing for the group to build beyond a link. Low effort, and Kestrel's review queue and rules apply as normal.
2. **Feed.** The group publishes a feed of ticked jobs and Kestrel reads it on a schedule. Jobs enter the review queue. Needs a small reader on Kestrel's side and a column to record the source group (SQL on both databases, with access tests). Whether any group can produce a feed is unknown.
3. **Direct post.** The group's site sends the job with a partner key. Smoothest, but needs a posting API on Kestrel and the most coordination.

Route 1 is the safest first step because it needs no feed and no Kestrel API.

## Suggested sequence

1. Hold the disclosure conversation. Raise the partnership only if it goes well.
2. Ask each group 1 practical question: can your board export or link ticked jobs, and would members opt in?
3. Start with the group that says yes first, and offer the same terms to the others.
4. Settle who receives applications, whether the group sees any numbers, and the revenue model.
5. Write the build plan for the chosen route, record each written exception in `CLAUDE.md`, and take it after audit part 2.

## Questions for Steve

- Which route each group could live with.
- Who owns applications, and whether a group sees counts.
- The revenue model for cross posted jobs.
- Whether the "Also posted via [group]" label is acceptable to every group.
- Whether to check The Optical Group's public site for a job board first.
