# Job board syndication and partner strategy

From the "Job Board integrations multi-post" chat of 13th November 2026. Saved on 28th November 2026 so it is not lost. It is research and advice from that chat. Figures and claims about other companies were not re-checked here, so check them before relying on them.

## Steve's decision (28th November 2026)

Save the strategy and a partner tracker, and contact nobody. Draft the first notes lightly, saved and never sent. Steve said this may change next week. Sending anything waits for his yes and for the disclosure conversation (see the gate below).

## Sending Kestrel jobs to other boards

The idea is a feed of live Kestrel jobs that other boards can read, for example `eyecarejobs.ca/jobs.xml`.

| Board | How jobs get in | Practical reality |
| --- | --- | --- |
| Indeed | An XML feed, or its partner API for applicant tracking systems (approval needed) | Indeed has been cutting back on listings from other job boards and favours jobs posted directly by employers. Free listings from a feed are not guaranteed to show. Paid sponsorship is billed by clicks against a budget. |
| SimplyHired | XML feed | Same parent as Indeed, much less traffic in Canada. Low return. |
| ZipRecruiter | Partner feed or applicant tracking system integration | Mostly a US business. It charges US$24 a day for each active job (from `docs/competitor-pricing.md`), which is the point of the /compare page. |
| Optical Prism | A partnership agreement, not a technical link | A Canadian eye care magazine with the exact audience, and no competitor to Kestrel. |

### What it would cost to build

1. **The feed (about 1 to 2 days).** Every field it needs already exists, because job pages carry Google's job markup. Each listing links back to the Kestrel job page, so applicants still apply through Kestrel.
2. **Rules carried over (about 1 day).** Expired jobs drop out at 30 days (60 during the free launch), Quebec jobs and unclaimed found listings stay out, pay must be shown, and a clinic ticks a box to choose whether its job goes out to other boards.
3. **Paid sponsorship (much larger).** Paying a board on a clinic's behalf means an ad budget, invoicing it back and reporting. That is a different business and needs Stripe first.
4. **A full partner API (weeks, and their approval).** Indeed's programme is aimed at applicant tracking systems.

### Why the advice was to wait

- It sends candidates to Indeed, where clinics can also post for free. That builds Indeed's habit, not Kestrel's.
- The /compare page says Kestrel is the focused, affordable alternative. "We also push your job to Indeed" muddies that.
- Google for Jobs already reads the job pages directly at no cost, and it is built.
- The rule that no Indeed text or links appear on Kestrel is not broken by sending jobs out, but it ties the two together more closely than Steve has chosen so far.

### Recommendation

1. Pursue Optical Prism as a partnership, not an integration: for example a "Featured eye care jobs from Kestrel" block in their newsletter or on their site, fed by the same small feed. It may also earn a link from an industry site.
2. Hold Indeed, ZipRecruiter and SimplyHired until after the paid launch. If clinics need more reach later, a paid "Boost to Indeed" add on could become a revenue line, not a free default.
3. Keep putting the effort into Google for Jobs and search, where the traffic goal is set.
4. Any feed that sends jobs to an outside service needs Steve's go ahead before it goes live.

## Partner list

The tracker is in `docs/marketing/partner-tracker.md`. In short: media and schools first, associations and software later, people who visit clinics after that, with buying groups, suppliers who also serve Eye Recommend, Université de Montréal and recruiters handled with care.

## The gate

Per CLAUDE.md: anything sold to suppliers, labs or buying groups waits for Steve's disclosure conversation, like sponsored directory listings. The chat judged media and schools low risk, but nothing here is to be contacted until Steve says go. Nothing from, or about, Eye Recommend appears in any outreach.
