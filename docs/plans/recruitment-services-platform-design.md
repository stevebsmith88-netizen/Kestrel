# Recruitment services on top of the job board: a partner agnostic design (1st December 2026)

Status: a plan only. Nothing is built, nothing is scheduled, and nothing here changes the launch plan or the feature freeze on 18th December 2026. It sits beside `docs/agency-pathway.md` (the stages and lawyer questions) and `docs/plans/partner-posting-idea.md` (the posting feed). Where they overlap, those two stay the record for what Steve decided.

Written from a memo draft Steve shared on 1st December 2026, which compared 3 ways of staffing a buying group's member clinics. The memo is not copied into the repository. Only the pricing mechanics are kept, as parameters, so the design works for any group, banner or supplier.

## Read this first: 3 things that gate everything

1. **The memo is addressed to Eye Recommend's leadership, and Steve works full time at Eye Recommend.** On 1st November 2026 Steve decided not to raise the agency idea in his disclosure conversation for now, because a paid placement service aimed at the same clinics could be read as a conflict (`docs/agency-pathway.md`, decision 2, "must be revisited, with advice, before any agency step"). Sending that memo is an agency step. It needs the conflict advice and the disclosure conversation first. The memo also pitches 1 group while this design must treat every group the same (CLAUDE.md, Separation from Eye Recommend).
2. **Claims in the memo that Kestrel cannot back today.** Kestrel has no passive candidate pool, no graduate cohort relationships and no recruiters. The rules ban scraping Indeed, LinkedIn, Jobs4ECPs and the college registers, and a candidate's profile is private. The "wider candidate pool", the 90 day guarantee and the "$300 to $600 per Indeed posting" and "$4,900 a day per vacant lane" figures need a source or need to come out before anyone outside reads them. The group's own figures (clinic and hire counts) should come from public information only. If any came from internal material, that is a separation problem and Steve should say so before the disclosure conversation.
3. **Licensing and fees.** Placing people for a fee can need a recruiter or temporary help agency licence. Ontario, as I understand it, began licensing recruiters and temporary help agencies in 2026, and other provinces differ. Candidates must never pay a fee. Placing regulated professionals adds duties. All of this is unverified until a Canadian employment lawyer confirms it (agency pathway, questions for the lawyer). Do not rely on this paragraph.

Memo arithmetic, checked: the totals add up (81 hires, $206,790 in house, $165,000 hybrid, $41,790 saving, $2,553 and $2,037 per hire). One point to tighten: the "$94,500 saved against a 20% agency" matches only the 22 full recruitment hires, not the 59 screening hires, so the memo should say so.

## The principle: 1 Partner shape, terms as data

Every group, banner or supplier is the same kind of thing to Kestrel: an **organisation** that has **locations** (the existing `employers` rows, migration 0047) and an **agreement** that says what Kestrel does for them and who pays. No partner name appears in logic. A partner is a row, and its terms are rows.

| Organisation kind | Who the locations are | Who usually pays | What differs |
| --- | --- | --- | --- |
| Buying group (Eye Recommend, OSI, TOG, any other) | Independent member clinics | Clinic, group, or both | Members compete for the same candidates, so priority rules must be written down |
| Corporate banner | Company owned locations | The company, centrally | 1 buyer, volume, central requisitions, an applicant tracking system (ATS) hand off, no member fairness issue |
| Supplier or manufacturer | Field roles, not clinics | The supplier | Territory roles, different role bands, no clinic profile |
| Independent clinic | 1 to 25 locations | The clinic | Today's self serve board and passes |

Treat all groups identically: same offer, same wording, same written exception recorded for each, listed alphabetically wherever they are named publicly.

## Service levels (what a partner can buy)

| Level | What Kestrel does | Fee shape | Needs |
| --- | --- | --- | --- |
| A. Board | Self serve posting, passes, alerts | Today's prices | Built |
| B. Partner posting | Group's members post through a pre filled link or feed | None, or a group fee | `partner-posting-idea.md`, route 1 first |
| C. Screening | A person reads applications and sends a short list to the clinic | Flat fee per role band, or a small percentage | Staff, ATS or tracker, consent, licence advice |
| D. Full recruitment | Sourcing, screening, submission, offer support, start | Percentage of first year base pay, with a replacement guarantee | All of the above, plus invoicing and a licence |
| E. Retainer (RPO) | Capacity for a partner's volume | Fixed monthly fee, plus a reduced hire fee | Capacity plan, SLA, reporting |

Fee models are parameters in a table, never constants in code: `fee_basis` (percent of base, flat, retainer), `rate`, `who_pays` (clinic, partner, split), `guarantee_days`, `replacement_terms`, `payment_terms`, `start_date`, `end_date`. A co funded model is just `who_pays = split` with 2 rates.

## Data model sketch (new, later, with access tests)

Reuse before adding. Locations, team levels, payments (0048), passes (0051) and consent records already exist.

- `organisations`: kind, name, public page address (never recomputed once set, see item 24), status.
- `organisation_locations`: organisation to employer, with who approved the link (the clinic opts in, never the group alone).
- `agreements`: organisation, service level, the fee parameters above, dates, signed wording version.
- `requisitions`: employer, optional job, role, band, province, service level, opened on, target start, status. A job can exist without a requisition (service level A) and a requisition can start a job.
- `placements`: requisition, candidate, stage, offer date, start date, base pay, fee due, invoice id, guarantee end, outcome.
- `talent_consents`: candidate, scope, wording version, date, source. Separate from applying. Off by default, never bundled at sign up.

Row level security: a partner sees only counts and its own locations' requisitions, never another partner's data and never a candidate who has not applied or consented. A clinic sees its own requisitions only. Candidates see only what concerns them.

## The logistics: from request to invoice

1. **Intake.** A clinic opens a requisition (role, pay, start date, practice details). Existing rules still apply: pay range, existing vacancy answer, AI screening answer, no Quebec, optometrist percentage pay with expected earnings.
2. **Triage.** Level A and B go straight to the board. Level C and D enter a queue.
3. **Priority.** Neighbouring locations asking for the same role are served first come first served by requisition time, with the rule written in the agreement and the same for every partner. Kestrel never favours a partner and never tells a clinic who else asked.
4. **Sourcing and screening.** Candidates who applied, plus candidates who opted in to talent matching. Nothing scraped. Licence checks use the candidate's own entered number and the college register by hand (`lib/licence.ts`).
5. **Submission.** A short list goes to the clinic with the candidate's consent for each name.
6. **Interview to offer to start.** Reuses the application stages. A placement record opens at the offer.
7. **Guarantee and fee.** The fee falls due on the start date. If the person leaves inside the guarantee, the agreement says replacement or credit. Invoices are separate from self serve checkout.
8. **Reporting.** Each partner gets monthly counts (requisitions, submissions, interviews, placements, time to fill) and no personal data.

## Capacity, unit economics and the pilot

Keep the model a spreadsheet of parameters until real numbers exist: clinics, hires per clinic a year, share captured, split between screening and full recruitment, average base pay by role band, fee rates, hires a recruiter can handle a year (the memo assumes 25 to 35, unverified), loaded cost, tools, guarantee failure rate and the cash timing of fees paid only on a start date. The decision between partner paid, group funded and co funded is mostly a cash flow and risk question for the group, so the same model answers it for every partner and for a corporate banner.

A pilot should be the same offer to any group that wants one: a fixed term (the memo suggests 90 days and 1 province), a written success target agreed beforehand (adoption, fill rate, time to fill, candidate and clinic satisfaction), a stop rule, and no exclusivity. Run it only after the gates above.

## Business structure

Keep the board and the recruitment service apart. The research in the agency pathway suggests a separate company so liability and the board's data stay apart, set up before the service holds candidate data beyond applications. The terms and posting policy currently say Kestrel is not a recruiter and bar agencies. They change only with lawyer advice, and clinics and candidates are told first.

## Build order (all after the freeze, launch and the gates)

1. Nothing before the freeze on 18th December 2026, and no outreach until the disclosure conversation.
2. After launch: partner posting by pre filled link (route 1), with the opt in per job.
3. Organisation layer, agreements as data, requisitions entered by hand (no candidate tooling yet).
4. Consent log and talent matching opt in (agency pathway stage 1).
5. Placement tracking, invoicing and monthly partner reports.
6. Corporate specifics (central requisitions, ATS export) and supplier specifics (territory roles) as agreement settings, not new code paths.

Every step with SQL: both databases, access tests in `scripts/dev/rls-tests.sql`, a check line in the combined file, and a database without the SQL keeps working.

## Open questions for Steve

1. Do you want the conflict advice and the disclosure conversation to cover the agency idea now, since the memo makes it live?
2. Which sources do the group's figures in the memo come from, and are they public?
3. Which partner paid model do you want to price first: clinic pays, group funds, or split?
4. Same offer to OSI, TOG and Eye Recommend on the same day, in writing?
5. Separate company before any candidate data beyond applications is held?
