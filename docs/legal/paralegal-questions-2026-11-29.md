# Questions for the paralegal, 29th November 2026

Kestrel Eye Care Jobs has no lawyer yet. This is one list of everything built or drafted that needs a legal read, so it can be sent in one go. Each item says where it appears, what it says today, and the question. Nothing marked "not live" is on the website. Steve decides what goes live after the answers.

Kestrel is a Canadian job board for eye care. Candidates are optometrists, opticians, assistants and technicians. Employers are independent and corporate clinics and suppliers. Pay is always shown.

## 1. Skills a candidate lists, and must-haves on a job (live on the site, off until the SQL is run)

**What it is.** A candidate can tick tests and equipment, dispensing and contact lens skills, languages and practice software from a fixed list, and switch on sharing (off by default). A clinic can tick up to 5 must-haves on a job (software, tests, dispensing and contact lens skills; no languages). A clinic then sees "4 of 5 must-haves listed, listed by the candidate, not verified by Kestrel" on an application, only for candidates who shared. If a candidate did not share, it says "Skills not shared", never "0 of 5". The list of applicants stays newest first and is never sorted, ranked or hidden by the match. Kestrel does not use AI to rank applicants.

**Questions.**
1. Do Ontario's job posting and screening disclosure rules, or human rights law, treat a rule based count like this as a screening tool that a clinic must disclose?
2. Is the wording "Listed by the candidate, not verified by Kestrel" enough?
3. Is it right to leave languages off the must-have list, and say a needed language in the ad instead?

## 2. The free repost sentence (not live)

**What it is.** A clinic whose job ran 3 months with no hire marked through Kestrel can post the same role again once, free. The feature is built. The sentence for the posting policy and terms is held until you read it. Steve wants it worded as a promise Kestrel may change, not a standing right:

> "If a post has run for 3 months and no hire was marked through Kestrel, we may let you post the same role at the same clinic again once, free of charge. This is a goodwill offer, it is not counted against a pass, and the post is reviewed like any other. We may change or end the offer at any time."

**Question.** Does this read as a promise we can change, and is anything missing?

## 3. "We read every post before it goes live" (live now on the posting policy)

**What it says.** The posting policy page says "We read every post before it goes live." Today a person at Kestrel does read every post, but that depends on volume.

**Question.** Should it say "during launch" or "currently", so it is not a standing promise as Kestrel grows? Steve's house rule is to avoid promising human review without that qualifier.

## 4. Payments wording in the privacy policy and terms (not live, needed before real payments)

Draft: `docs/legal/payments-privacy-draft.md`, with `docs/legal/terms-passes-draft.md` and `docs/legal/refund-policy-draft.md`. Open points from those drafts:
1. Add Stripe to the list of service providers in the privacy policy and to the retention table.
2. Confirm 6 years for payment and invoice records, and that they are kept even when a clinic deletes its account or a job.
3. The wording for agreeing to charge a saved card later (a card is saved when a job is sent for review and charged only when approved), and whether Stripe's own page needs to show it.
4. Refund on a yearly pass.
5. Is 30 days notice of a price change enough, and how should "one group" be defined for a pass used by a corporate group?
6. Does a "Sponsored" post label need specific wording?
7. The recruiter wording in the posting policy: "Outside recruiters, staffing agencies and job brokers may not post. A corporate group's own recruiting or HR team may post for the group's own locations." Is it clear and enforceable?

## 5. Retention and the pay history (privacy policy updated 28th November 2026, SQL not yet run)

**What it says today** ("How long we keep it"):
- Applications and the resume copy sent with each: deleted 2 years after the job ends. A renewed job starts the 2 years again from its next end.
- Job posts: deleted 3 years after the job ends.
- Before a published post is deleted, its role, province, year and pay range are saved on their own and kept, with nothing that names the clinic, the job or an applicant.
- Payment and invoice records: kept 6 years.

**Detail you should know.** To count how many different clinics a pay figure comes from, each saved pay row carries a one way fingerprint of the clinic. Nobody without Kestrel's private salt can turn it back into a clinic, but it is pseudonymous, not fully anonymous. The policy wording says "nothing that names the clinic".

**Questions.**
1. Are these periods reasonable for job applications and resumes?
2. Is it fair to call the pay history anonymous, or should it say "does not name the clinic"?
3. Should the fingerprint be mentioned?

## 6. Small additions to the privacy policy (partly live, partly not live)

Live since 28th November 2026, for a read:
- **Planning to move to Canada.** A candidate can tick it and give the province. A clinic sees "Planning to move to Canada, to [province]. Kestrel does not check work status, visas or registration." with their Available from date. No country is collected.
- **Clinic logo.** An owner uploads a logo, which is public. We resize it and remove location data, and delete it with the account. Clinics are told to upload their own logo only, with no photos of patients. Should the clinic also confirm it has the right to use the logo?
- **Skills.** See item 1.

Not live (`docs/legal/privacy-policy-ideas-from-competitors.md`): age (Kestrel is for people at least 16, the age is your call), what happens to information if the business is sold, links to clinics' own websites, and Do Not Track.

## 7. How many people a job is hiring for (live, off until the SQL is run)

A clinic can say it is hiring 2 to 5 people for the same role, pay and place in 1 post, shown as "Hiring 3". The existing vacancy answer and the "uses AI to screen candidates" answer apply to every opening. A different pay or place needs its own post. Pricing for extra openings is not set.

**Question.** Does anything in the fake jobs policy (`/fake-jobs`) need to change for multi opening posts?

## 8. The role must match the person hired, and Kestrel may correct a role (not live)

Posts are priced by role band, and the card is charged only when Kestrel approves. A reviewer can now correct a role that does not match the job described (for example an optometrist job posted as an assistant job). If the corrected role costs more, the post goes back to the clinic and nothing is charged until the clinic agrees. Proposed wording for the posting policy and terms:

> "The role you choose must match the job you are hiring for and the person you hire. We may correct the role on a post before it goes live. If the corrected role has a higher price, we will tell you and you will not be charged until you agree. We may remove a post whose role does not match the job."

**Question.** Is this clear and enforceable, and is "may remove a post" proportionate?

## 9. A clinic can read an applicant's internal id (for information, not live wording)

A clinic's own sign in can read the random internal id of a candidate for applications to its own jobs. It opens nothing: a candidate's profile can be read only by that candidate, and skills and the moving to Canada tick reach a clinic only through the application, and only while the candidate shares them. **Question.** Is this worth a line in the lawyer pack or privacy policy, or is it too technical to mention?

## Sending this

Short version for the covering email: "Nine items, in order of how soon they matter. Items 1 to 3 are live or about to be. Items 4 and 8 are needed before we take real payments. Item 9 is for information. Which would you like first?"
