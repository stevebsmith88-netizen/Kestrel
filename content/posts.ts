import type { Post } from "../lib/blog.ts";

// Blog posts, newest first. A post is shown from its date (see isPublished in lib/blog.ts), so a future date schedules it. To add one, copy a block below and change it, then check with `npm test`.
// Every post needs a topic (lib/blog.ts BLOG_TOPICS), which groups it on the blog page. Write the way the rest of the site reads: warm and plain, numerals, British spelling, and no dashes as punctuation.
export const POSTS: Post[] = [
  {
    slug: "working-in-eye-care-2026",
    title: "Working in eye care in 2026: pay, hours and what to watch in 2027",
    description: "What 460 optometrists reported for 2025, Job Bank's new figures for opticians and support roles, how they compare with last year, and what surprised us.",
    date: "2026-11-24",
    topic: "pay",
    body: `![A close up of a human eye in black and white, with a warm amber iris and fine lashes.](/images/blog/working-in-eye-care-2026.jpg)

Late in 2026, 2 new sets of numbers arrived. On 18th November, [Job Bank refreshed its wages](https://open.canada.ca/data/en/dataset/adad580f-76b0-4502-bd05-20c125de9116) for opticians, optometric assistants, reception teams and practice managers. Around the same time, a survey of 460 optometrists gave a detailed look at what they earned in 2025, how they are paid and how much they work. Read side by side they say more than either does alone, and some of the figures surprised us.

## What optometrists reported

The survey is the [Canadian Optometry Landscape Report](https://images.opto.com/opto/documents/canadian-optometry-landscape-report-part-2-income.pdf), written by Dr. Wynn Nguyen for Canadian New ODs and sponsored by OSI Group. It leans recent: 57% of the 460 respondents graduated in 2013 or later, and most trained at Waterloo. So it is a detailed picture of those respondents, and not a count of every optometrist in the country. An [earlier edition](http://newods.ca/wp-content/uploads/2025/05/Canadian-New-ODs-FINAL-REPORT.pdf) ran in early 2025.

The median take-home income for 2025, before tax, was $175,000, from 323 optometrists, leaving out 2025 graduates because they worked only part of the year. Owners reported $200,000 and associates $168,310. Per day worked, the medians were $996 for owners and $775 for associates. By province, Ontario came in at about $169,000, Alberta at about $163,000 and British Columbia at $180,000.

> Associates reported a median of $775 for each day worked, and owners $996.

A typical week was shorter than many people assume: 4 days, about 33 hours with patients, 15 patients a day (12 of them full exams) and 24 days of vacation. Associates worked 4.5 days a week to owners' 4. The report also found that a longer week did not pay more. Median income peaked at $190,000 for people working 4.5 days and slipped to $175,000 for those working 5.5 days or more, while income per day fell from about $1,000 at 3.5 days or fewer to $712 at 5.5 or more.

Then there is how people are paid, which is where offers differ most. 9 in 10 associates are paid a percentage of what they produce. Among associates on a single percentage across services and products, the median is 23%, and about 3 in 4 of them sit between 20% and 25%. A guaranteed minimum is less common: 32% of associates have one, usually a daily amount, with a median of $600 a day. It depends heavily on where you are. 63% of respondents in British Columbia and 62% in Alberta have a guarantee, against 21% in Ontario. It also depends on when you graduated: 39% of 2021 to 2025 graduates have one, against 17% to 21% of those who graduated before 2016. One caution: the report separates a single percentage across services and products (56% of associates) from one that varies between them (32%), but it doesn't say which products, such as glasses, contacts or drops, a percentage covers. That's the first question to ask.

> 9 in 10 associates are paid a percentage of what they produce.

On the hiring side, 1 in 5 owners surveyed said they are struggling to recruit an associate, and 71% of those named too few candidates in their region. The gap between regions was wide: 40% of Prairie owners reported trouble (17 of 42), against 11% in Ontario (10 of 88), a gap the report calls statistically significant. Of the owners who did hire, 63% found someone within a year and 15% searched for more than 2 years. Owners who were struggling were asked what daily minimum they would pay: the median answer fell in the $601 to $750 bracket, above today's $600 median, from 22 owners.

> 1 in 5 owners say they are struggling to recruit an associate.

Keeping people comes down to money and raises. 70% of owners with associates said they had never given a percentage raise, and 55% of associates had never asked for one. Of those who asked, 68% got one. Among the 20 associates who asked and were refused, 16 named a reason to leave. That's a small group, but it's a sharp reminder that a refused raise is often the start of a resignation.

## What Job Bank says now, and how it compares with 2025

Job Bank's 2026 file replaces the one released in November 2025, and the survey years behind it moved from 2023 and 2024 to 2024 and 2025. The comparison below is between those 2 files. It is not a count of raises, and Job Bank does not publish how many people each figure is based on, so a swing in 1 province can be sampling as much as pay. You can see every role and province in our [pay table](/resources#pay) and the [2026 summary](/resources/eye-care-pay-summary).

Typical (median) hourly pay for opticians and optometric assistants in the 8 provinces we cover:

| Province | Optician 2025 | Optician 2026 | Assistant 2025 | Assistant 2026 |
| --- | --- | --- | --- | --- |
| Ontario | $24.04 | $29.00 | $22.00 | $24.00 |
| British Columbia | $30.82 | $29.00 | $25.00 | $28.00 |
| Alberta | $28.00 | $28.00 | $22.50 | $24.00 |
| Saskatchewan | $30.10 | $30.00 | $22.83 | $24.00 |
| Manitoba | $29.69 | $28.90 | $20.00 | $22.00 |
| Nova Scotia | $28.07 | $30.00 | $24.00 | $24.50 |
| New Brunswick | $28.50 | $27.63 | $23.00 | $24.24 |
| Newfoundland and Labrador | $29.59 | $30.03 | $22.00 | $22.41 |

> Ontario's optician median rose 21% in a year, and Job Bank doesn't say why.

For opticians, the typical province barely moved: across the 8 provinces we cover, 3 medians rose, 4 fell and 1 stayed put, and the typical change was nil. The headline is Ontario, up from $24.04 an hour to $29.00, a rise of 21%, while British Columbia slipped from $30.82 to $29.00. Our [optician pay guide](/blog/optician-pay-canada) has the full table. For optometric assistants, every province rose, with a typical increase of 6%: British Columbia went from $25.00 to $28.00, Manitoba from $20.00 to $22.00 and Ontario from $22.00 to $24.00. See our [guide to optometric assistant jobs](/blog/optometric-assistant-jobs-canada) for what the work involves. Reception and patient care teams rose in 6 of 8 provinces, typically by 3%. Practice managers, using Job Bank's closest group, rose in 5 of 8 provinces, with a typical rise of 9% and Ontario up 15%, from $31.00 to $35.75.

Optometrists did not change at all, because Job Bank's optometrist figures still come from the 2021 Census. They will stay that way until newer census data arrives. Job Bank shows a median of $78,000 for optometrists in Ontario, which is less than half of the survey's roughly $169,000. The 2 measure different things. Job Bank's figure covers every optometrist in the census, including part time and self employed practitioners, and the survey leans to full time, recent graduates. Our pay table still shows Job Bank's optometrist figure, labelled with its census year. For what associates are offered today, though, this survey is the better guide.

> Job Bank shows $78,000 for Ontario optometrists. The survey found about $169,000.

## What surprised us

The Ontario optician jump is the one we keep returning to. A 21% rise in a year is large, Job Bank does not explain it, and a single new year of survey data can do that to a province. We would wait for next year's file before calling it a trend.

The gap between Job Bank and the survey for optometrists was bigger than we expected, and so was the Ontario guarantee figure. Ontario now has rules on posting pay, yet only 21% of respondents there have a guaranteed minimum, against about 60% in British Columbia and Alberta. A floor is already more common among newer graduates, so it wouldn't be a surprise to see it spread.

> Only 21% of Ontario optometrists in the survey have a guaranteed minimum, against about 60% in the west.

Working more did not pay more. And mentorship ranked last for 43% of optometrists choosing a practice, behind autonomy (39% ranked it first), income (30%) and clinic culture (23%). Newer graduates lean to income: 45% of 2021 to 2025 graduates put it first, against 19% of those who graduated before 2000. Mentorship still matters, but few people pick a clinic for it. It tends to matter once they're there.

## What to watch in 2027

None of this is a forecast. These are the things we'll be checking.

Posted pay comes first. Since 1st January 2026, Ontario employers with 25 or more employees on the day a job is posted must state a pay range of no more than $50,000 in a public job ad (unless the pay tops $200,000), say whether the job is an existing vacancy, say whether they use AI to screen applicants, avoid asking for Canadian experience, and tell interviewed candidates within 45 days of the interview whether a hiring decision has been made. The wording is in [O. Reg. 476/24](https://www.ontario.ca/laws/regulation/240476), and the province's own [guide to recent changes](https://www.ontario.ca/document/your-guide-employment-standards-act-0/recent-changes) explains it in plain terms. We expect more real pay ranges in job ads this year, and, once Kestrel has enough posted jobs, we plan to publish typical posted pay beside Job Bank, labelled as its own source. Our [job ad checklist](/blog/eye-care-job-ad-checklist) covers what a good ad includes.

The rules do not apply to an employer with fewer than 25 employees, so a small clinic is free to leave pay out. It is still good practice for attracting candidates, which is why every job on Kestrel shows pay, whatever the size of the clinic. Every ad also says whether the job is an existing vacancy and whether the clinic uses AI to screen applicants, and no ad can ask for Canadian experience, so an ad on Kestrel carries the main things the Ontario rules ask a posting to include. Kestrel is a job posting platform too, which is why every job page has a way to report a fraudulent post and the [policy on fake jobs](/fake-jobs) is public. Our guide to [Ontario job ad rules for eye care clinics](/resources/ontario-job-ads) explains what a covered ad must include.

Guarantees come second. If the 39% of recent graduates with a guaranteed minimum is a sign of where offers are heading, clinics that don't post a floor will find it harder to compete. Ontario, at 21%, is where a change would show most.

The Prairies come third. If owners there keep struggling to recruit, we would expect to see more daily minimums. The [Canadian Association of Optometrists](https://opto.ca/sites/default/files/2026-02/Optometry_in_Canada.2026.ENG_.pdf) tracks the workforce in its 2026 "Optometry in Canada" report.

The next Job Bank file, due in November or December, will show whether Ontario's optician figure holds. Another edition of the survey next year would turn these comparisons into a real year on year series.

## If you are hiring, and if you are looking

If you are hiring, the 3 things the numbers point to are simple: say what a percentage is a percentage of, post a daily or annual floor, and describe the week (days, patient load, who covers Saturdays).

If you are looking, ask what the percentage covers, ask for the clinic's own estimate of what the role earns in dollars, and ask when the first pay review happens. If you are weighing a path into ownership, the survey found that about half of the optometrists who started in private practice or beside an independent optical are owners today, against 25% to 31% of those who started in corporate or franchise settings.

[See eye care jobs across Canada](/jobs)

::: Where these figures come from

- [Canadian Optometry Landscape Report, Part 1: Demographics, chapters 1 to 3](https://images.opto.com/opto/documents/canadian-optometry-landscape-report-part-1-demographics-chapters-1-3-v16.pdf), Dr. Wynn Nguyen for Canadian New ODs, sponsored by OSI Group (460 respondents, 2025 income)
- [Canadian Optometry Landscape Report, Part 2: Income](https://images.opto.com/opto/documents/canadian-optometry-landscape-report-part-2-income.pdf)
- [Canadian Optometry Landscape Report, Part 3: The practice, chapters 5 to 8](https://images.opto.com/opto/documents/canadian-optometry-landscape-report-part-3-the-practice-28chapters-5-8-29.pdf)
- [2025 New ODs Report](http://newods.ca/wp-content/uploads/2025/05/Canadian-New-ODs-FINAL-REPORT.pdf), Canadian New Optometrists
- [Job Bank wages dataset](https://open.canada.ca/data/en/dataset/adad580f-76b0-4502-bd05-20c125de9116), Employment and Social Development Canada, file of 18th November 2026, under the Open Government Licence, Canada, adapted by Kestrel and not endorsed by the Government of Canada
- [How Job Bank works out wages](https://www.jobbank.gc.ca/trend-analysis/search-wages/wage-methodology)
- [Job Bank wage search](https://www.jobbank.gc.ca/trend-analysis/search-wages)
- [Optometry in Canada 2026](https://opto.ca/sites/default/files/2026-02/Optometry_in_Canada.2026.ENG_.pdf), Canadian Association of Optometrists
- [Canadian Association of Optometrists reports](https://opto.ca/olf/reports)
- [O. Reg. 476/24, Rules and exemptions re job postings](https://www.ontario.ca/laws/regulation/240476), Ontario
- [Your guide to the Employment Standards Act: recent changes](https://www.ontario.ca/document/your-guide-employment-standards-act-0/recent-changes), Ontario
- [Canadian New ODs 2025 workforce report announcement](https://www.opto.com/news/214/canadian-new-ods-launch-2025-workforce-report-backed-by-osi-group/), OSI Group
- [Canadian Association of Optometrists, new optometrists report 2023](https://opto.ca/sites/default/files/2023-01/NEW-OD-REPORT-2023-FINAL.pdf)

:::`,
  },
  {
    slug: "clinic-to-lens-rep-supplier-role",
    title: "From the clinic to the road: moving into a supplier role",
    description: "What changes when an optician, assistant or clinic manager becomes a lens rep, trainer or account manager, and how to make the move well.",
    date: "2027-01-05",
    topic: "careers",
    body: `![A person in a wheat field at sunset holds an ear of wheat in 1 hand and a tablet in the other.](/images/blog/clinic-to-lens-rep-supplier-role.jpg)

Every week a rep walks into your clinic with a sample case, a new lens design or a problem to sort out with an order. Plenty of opticians, assistants and managers have watched that and wondered whether they could do the job. Many of the people doing it started exactly where you are.

Lens labs, frame companies, contact lens makers, equipment suppliers and software companies all hire people who know clinics. Our guide to [field based eye care jobs](/blog/field-based-eye-care-jobs) describes the roles themselves. This one is about the move: what changes, what carries over, and how to make it without regretting it.

## What carries over

Your customers are clinics, and you already know how a clinic works. You know why a remake is a headache at 4 on a Saturday, why an owner cares about turnaround more than a slightly better price, and what a busy dispensary has time to listen to. That is the hardest thing to teach a rep who has never worked behind the counter, and a big part of why suppliers often look for clinic experience.

Product knowledge carries over too. An optician who can explain why one progressive design suits a patient better than another can explain it to the staff who will sell it. That is the heart of trainer and educator roles, which are often the gentlest step out of the clinic.

## What changes

| | In the clinic | In a supplier role |
| --- | --- | --- |
| Your customer | Patients | The clinic team and owner |
| Where you work | 1 location, a set schedule | A territory, much of it in the car |
| How you are paid | Wage or salary | Often a base plus a share tied to sales |
| What a good day looks like | Patients helped, the day ran on time | Accounts looked after, orders up, problems solved |
| Who is around you | A team, all day | Mostly on your own |

The last row surprises people most. In a clinic the team is there all day. On the road you plan your own week, drive between accounts and report to a manager you may see once a month. Some people love the independence. Others miss the team more than they expected.

> Your clinic experience is what the supplier is hiring. Lead with it.

## Questions to ask before you say yes

Our field based guide covers the basics: the size of the territory, how much of the pay is base, and who pays for the car. A few more are worth asking when you are moving from a clinic.

- How are targets set, and what happened to the last person who missed them?
- Is there a settling in period before the variable part of the pay counts?
- How many nights away from home should I expect in a typical month?
- What training will I get on the products, and on selling?
- If I want to move back towards education or training later, does the company have those roles?

## How to make the move

Start with the reps who already visit your clinic. Ask them what the job is really like, what they wish they had known, and whether their company is hiring. Most are happy to talk, and a referral from a rep can count for a lot.

When you apply, write your resume for a supplier, not a patient. Show the things a supplier cares about: products you know well, staff you have trained, how you improved something in the dispensary, and any sales or targets you have hit. A short, specific [cover letter](/blog/cover-letter-optical-job) that says why this company and why now helps more than a long list of duties. For the interview, our guide to [STAR questions](/blog/star-interview-method) shows how to turn clinic stories into answers.

If you are not ready to leave the clinic, a trainer or educator role, or a part time project with a supplier, is a way to try the work before committing.

On Kestrel, suppliers post field based roles beside clinic jobs, and you can filter the search to show only those.

[See field based jobs](/jobs?arrangement=field)`,
  },
  {
    slug: "optometrist-pay-canada",
    title: "Optometrist pay in Canada: salary, day rates and percentage deals",
    description: "How optometrists are paid in Canada, from salaries and day rates to a percentage of billings, and how to compare offers that are built in different ways.",
    date: "2026-12-01",
    topic: "pay",
    body: `Ask 3 associate optometrists how they are paid and you may get 3 different answers. One is on a salary, one is paid by the day, and one takes a share of what they bill, perhaps with a guaranteed minimum underneath. That makes offers hard to compare, and it is the reason this guide is about how pay is built before it is about the numbers.

![A woman rests her chin at a slit lamp during an eye exam, as the optometrist adjusts the instrument.](/images/blog/optometrist-pay-canada.jpg)

## Who is paying, and how

Most new optometrists start as associates. In Ontario, the Canadian Association of Optometrists' 2025 report counted 1,636 associates, independent contractors and employees against 1,080 owners and decision makers. So for most people reading this, the question is what an owner or a group will offer, and in what form.

There are 4 common shapes.

A salary is a fixed amount a year, usually for set days and hours, often with benefits. It is predictable, and it is the easiest to compare with other jobs.

A day rate is a fixed amount for each day worked. It is common for part time and locum work, and for associates who split their week between clinics. A day rate often comes without paid holidays or benefits, so a day rate times 5 is not the same as a salary.

A percentage is a share of what you bring in. The detail that matters is what it is a share of. Production is the value of the work you do. Collections is what the clinic actually receives, after unpaid bills and insurance refusals. Billings is what is invoiced. Exam fees means the fees for your exams only, without any glasses or contact lenses sold. A higher percentage of a smaller base can pay less than a lower percentage of a larger one.

A guaranteed minimum with a percentage combines the 2: you are paid the minimum, or the percentage when that comes to more. It protects you while you build a patient base, which can suit a new associate.

> A higher percentage of a smaller base can pay less than a lower percentage of a larger one.

## What is typical

From what we see across the industry, day rates for associate optometrists commonly sit somewhere around $500 to $800 a day, and often higher in rural areas, where optometrists are harder to find. Treat that as a rough guide, not a survey: the right figure depends on the province, the town and how full the book is.

Different practices use different models for good reasons. A day rate gives both sides a predictable number, which suits a clinic whose patient numbers vary through the week or the season, and it is a common choice for larger groups. A percentage suits a long established practice with a full book, where an experienced associate can earn more than a typical day rate would pay. Neither model is better in itself. What matters is how busy the chair will be.

If you are hiring, it is worth posting a daily minimum, even one you expect your associate to beat most days. Newer graduates increasingly look for that floor before anything else, because it lets them compare offers that are built in different ways.

## Turning a percentage into dollars

The only way to compare a percentage with a salary is to turn it into dollars, and that means asking for numbers. Here is the sum, with made up figures to show how it works.

Say you see about 2 patients an hour for a 7 hour day, so around 14 exams. The Canadian Association of Optometrists puts a comprehensive exam with imaging at $200 to $250, so take $225. That day bills about $3,150 in exam fees. At a made up 30% of exam fees, you would earn about $945 for the day. At 25% of a production figure that also counts the glasses and contact lenses your patients buy, the answer could be higher or lower, depending on how much the clinic sells.

| | Example day |
| --- | --- |
| Exams | 14 |
| Fee per exam | $225 |
| Exam fees billed | $3,150 |
| Your share at 30% of exam fees | About $945 |

These are not typical rates, only a way to do the sum. A full day like this one could beat a typical day rate, and a quiet one would not. Your real answer depends on how full the book is, how many patients do not show, and what the percentage is of.

## Questions to ask before you sign

- What exactly is the percentage of: production, collections, billings or exam fees?
- How full has the book been for the last associate in this chair, and how many no shows are usual?
- Is there a guaranteed minimum, and for how long?
- Who pays for equipment, continuing education, licence fees and liability insurance?
- Are you an employee or an independent contractor? It changes your tax, your benefits and who pays into the Canada Pension Plan.
- What did the last associate earn in their first full year, in dollars?

The last question is a fair one to ask, and the answer tells you more than any percentage.

## How Kestrel shows optometrist pay

Every optometrist job on Kestrel shows its pay, in whatever shape the clinic uses: a salary, a day rate, a percentage, or a guaranteed minimum with a percentage. A percentage never appears on its own. The clinic must also give its own estimate of what the role earns in dollars, by the day or the year, so you can compare offers like for like. The percentage range is limited to 10 points, and a day rate range to $200, so the figures stay meaningful.

If you are hiring, our [job ad checklist](/blog/eye-care-job-ad-checklist) covers the rules several provinces now apply to pay in job ads. If you are weighing up a role on the optical side, our [optician pay guide](/blog/optician-pay-canada) sets out what opticians earn in each province.

[See optometrist jobs across Canada](/jobs)`,
  },
  {
    slug: "optometric-assistant-certification-canada",
    title: "Optometric assistant courses and certification in Canada",
    description: "No licence is needed to work as an optometric assistant. What the CCOA program, college certificates and training on the job each offer, and how to choose.",
    date: "2026-12-15",
    topic: "careers",
    body: `![An eye imaging instrument on a desk in a clinic, with someone working at a keyboard beside it.](/images/blog/optometric-assistant-certification-canada.jpg)

Unlike opticians and optometrists, optometric assistants do not need a licence in any province. You can be hired with no eye care experience at all, and many clinics prefer to train a reliable, friendly person their own way. So why would anyone take a course? Because it can get you hired faster, give you confidence with the equipment, and show a clinic you mean to stay.

There are 3 routes, and plenty of good assistants have taken each of them.

## Training on the job

This is the most common way in. The clinic teaches you its pre-tests, its equipment, its booking system and its way of looking after patients, usually with a colleague beside you for the first weeks. It costs you nothing and you are paid while you learn. The catch is that the quality depends entirely on the clinic, so ask at the interview who will train you, on which tests, and how long it usually takes. What an assistant may do is also set by the optometrist and the rules in your province, which our guide to [optometric assistant jobs](/blog/optometric-assistant-jobs-canada) explains.

## The CCOA program

The Canadian Certified Optometric Assistant program, or [CCOA](https://opto.ca/ccoa), is run by the Canadian Association of Optometrists. It is online, and it is open only to people employed by a member optometrist of the association, who sponsors you for the length of the program. In practice that means you take it once you have a job, often with the clinic's support.

The full program has 9 modules covering customer service, office organization, technical skills and current practice, plus a workshop. Then comes a final exam: 100 multiple choice questions in 2 hours, taken online, with a pass mark of 65% and 2 rewrites allowed if needed, for a fee. On the self paced option you have up to 24 months to finish. There is also a 6 week introduction called The Basics, and single modules for people who want the learning without the certificate. Certification has to be kept up with continuing education once you have it.

> A certificate will not replace a good clinic, but it tells the next one you took the job seriously.

## A college certificate

A few colleges teach assisting as a program of its own. The Southern Alberta Institute of Technology, for example, offers a Certificate in Ophthalmic and Optometric Assisting, which covers work in optometry clinics and in eye surgeons' clinics, with a practicum. A college route suits someone who wants to train before looking for work, or who is changing careers and wants a structured start. Check the current length, cost and entry requirements with the college itself, and ask a couple of local clinics whether they value it before you enrol.

| Route | Best if you | What you need |
| --- | --- | --- |
| Training on the job | Want to earn while you learn | A clinic willing to train you |
| CCOA | Already work for a member optometrist | Your employer's sponsorship |
| College certificate | Want to train before applying | Time and tuition, and the entry requirements |

## Which matters most to a clinic

Ask a clinic owner what they look for in an assistant and the answer is rarely a certificate. It is someone who turns up, stays calm with an anxious patient, learns the equipment and asks good questions. Training of any kind helps you show those things, and it helps most when you can say what you can actually do: which pre-tests you run, which imaging you know, and how many patients a day you are used to.

If you are hiring, saying in your ad how you train new assistants, and whether you support the CCOA, is one of the simplest ways to attract good people. Our post on [writing an optometric assistant job ad](/blog/optometric-assistant-job-ad) shows how.

[See optometric assistant jobs across Canada](/jobs)`,
  },
  {
    slug: "how-to-become-an-optometrist-canada",
    title: "How to become an optometrist in Canada",
    description: "The 2 schools, the national board exam, the provincial licence and the routes for optometrists trained abroad, with where the jobs are.",
    date: "2027-01-19",
    topic: "careers",
    body: `![An optometrist in a white coat adjusts a phoropter in front of a smiling patient in an exam chair.](/images/blog/how-to-become-an-optometrist-canada.jpg)

Becoming an optometrist in Canada takes a Doctor of Optometry degree, a national board exam and a licence from the province where you will practise. The steps are the same wherever you start, and the field is small enough to describe in full. This guide was checked against the schools', the exam board's and the regulators' own sources in November 2026, but confirm the details with them before you apply.

## The degree

Canada has 2 schools of optometry. The [University of Waterloo](https://uwaterloo.ca/optometry-vision-science/future-optometry-students) offers the only English language program, a 4 year Doctor of Optometry (OD) degree accredited by the Accreditation Council on Optometric Education. Applications go through the Ontario Universities' Application Centre, followed by the CASPER test and an interview. The École d'Optométrie at the Université de Montréal teaches in French.

Places are limited. According to the Canadian Association of Optometrists' [2025 report on optometry in Canada](https://opto.ca), the most recent graduating classes were 94 at Waterloo and 43 at Montréal. Entry is competitive, so check each school's current prerequisites and deadlines well ahead. The shortage of places is now a live topic: our post on [why nearly half of Canada's new optometrists trained in the US](/blog/canadian-optometry-schools-students-training-abroad) sets out what the association says and the new programs it supports.

## The national exam

Every province requires the exam set by the [Optometry Examining Board of Canada](https://oebc.ca) (OEBC), whose members are the 10 provincial regulators. It has 2 parts, a written exam and a clinical exam called the OSCE. Students in an accredited OD program can sit the written part within 18 months of their expected graduation and the OSCE within 12 months, so most take them in their final year.

Registration opens for set windows. For the next sitting it runs from 4th January to 12 noon Eastern on 29th January 2027, so if you are in your final year, check the [key dates](https://oebc.ca/taking-the-exam/dates-deadlines-location/) now. Ontario and British Columbia have also stopped accepting the American board exam for new licences, apart from candidates who had registered for it by March 2025, so the OEBC exam is now the route for almost everyone.

> The degree and the exam are national. The licence is not.

## The licence

Once you pass, you apply to the regulator in the province where you will work. Each sets its own requirements on top of the exam, so read the regulator's application page early. In some provinces the regulator is also the provincial association.

| Province | Regulator | Optometrists per 100,000 people |
| --- | --- | --- |
| British Columbia | College of Health and Care Professionals of BC | 19.6 |
| Alberta | Alberta College of Optometrists | 22.2 |
| Saskatchewan | Saskatchewan Association of Optometrists | 17.7 |
| Manitoba | Manitoba Association of Optometrists | 14.9 |
| Ontario | College of Optometrists of Ontario | 21 |
| New Brunswick | New Brunswick Association of Optometrists | 17.7 |
| Nova Scotia | Nova Scotia College of Optometrists | 16.7 |
| Prince Edward Island | Prince Edward Island College of Optometrists | 15.6 |
| Newfoundland and Labrador | Newfoundland and Labrador College of Optometrists | 11.2 |

The last column comes from the Canadian Association of Optometrists' 2025 report, worked out from 2021 census population figures.

## If you trained outside Canada

There are 2 routes, both starting with an evaluation through the Federation of Optometric Regulatory Authorities of Canada (FORAC). Depending on the result of its evaluating exam, you either challenge the OEBC exam directly, or complete a bridging program first: the International Optometric Bridging Program at Montréal or the Advanced Standing Optometry Preparatory Program at Waterloo, which had 28 students between them in 2025. Then you apply for a provincial licence like everyone else.

## Where the work is

The Canadian Association of Optometrists says Canada has one of the highest numbers of optometrists per person in the world, and in its 2025 report, students described a crowded job market in the big cities. The same report found a shortage of optometrists outside urban centres in every province. If you are open to working outside the big cities, you may find more openings and less competition for them.

Most new graduates start as associates. In Ontario, the report counted 1,636 associates, independent contractors and employees against 1,080 owners. When you weigh up offers, look at how pay is set, whether by salary, a daily rate or a percentage of what you bill, and what a typical week looks like. If you are hiring an optician as well, our guide to [becoming an optician in Canada](/blog/how-to-become-an-optician-canada) covers their route.

[See optometrist jobs across Canada](/jobs)`,
  },
  {
    slug: "is-optometry-a-good-career-canada",
    title: "Is optometry a good career in Canada? How a clinic makes money",
    description: "How an optometry clinic earns, why patients come back, and whether you need to own one. A plain look at optometry as a career in Canada.",
    date: "2027-02-12",
    topic: "careers",
    body: `People who are thinking about optometry school often ask the same few questions. How can a clinic make money if people only come in about once a year? Why would anyone buy glasses from an optometrist when they can buy them online or at a big store for less? Do people even care about their eye health? And is it a good career, or a risky one? Here are plain answers, from the way clinics work day to day.

## Two kinds of patient, and a lot of them

Almost everyone who comes through the door is one of 2 kinds of patient. Some have a concern: blurry vision, a red or sore eye, headaches, something that does not feel right. The rest come for a routine check. Different neighbourhoods and towns attract different mixes. A clinic near a school sees a lot of children, one in a retirement area sees more older patients, and one by an office tower sees people who spend their days on screens.

Eye care is a large market in Canada. In a busy clinic an optometrist can see somewhere around 15 to 20 patients on a full day, and in some places the appointment book is full for months ahead. That varies a great deal by town and by clinic, so treat it as an idea of the scale and not a promise.

## How a clinic earns, and why patients come back

A clinic earns from exams, from glasses and contact lenses, and from ongoing care. That last part answers the once a year worry, because many patients come back more often. Contact lens wearers need follow up and renewals. Children whose short sightedness is being managed are seen regularly. People with dry eye, or with a condition such as glaucoma or diabetes that affects the eyes, need regular checks. In some provinces public health insurance covers certain exams for children, older adults or people with particular conditions, and the rules differ by province, so check your provincial ministry of health.

> Many patients come back more often than once a year.

## Why people still buy glasses from a clinic

Online shops and big stores are cheaper for a simple pair of glasses, and plenty of people use them. People still choose a clinic for the fit and adjustment, for progressive lenses that are right the first time, for a warranty and an easy fix when something goes wrong, and for the person who tested their eyes standing behind the result. For many clinics, glasses and lenses are an important part of the income, which is why good clinics put real effort into the dispensary.

## You do not have to own a clinic

Many optometrists never own one. Associates work in independent practices and in groups, paid by salary, by the day or by a share of what they bring in, and our guide to [optometrist pay](/blog/optometrist-pay-canada) explains how those models differ. Once you are qualified, there are many other routes: contact lens and lens companies, research, dry eye and other specialties, and locum work. Demand for optometrists is strong in many parts of the country, and it tends to be strongest the further you are from the biggest cities. If you are willing to relocate, you have more choice.

## Look at both sides before you decide

Independent practices and corporate groups are both good places to learn, and they feel different. In an independent practice the owner is usually close by and the team is smaller. In a group there are often written systems and more places to move to. Our post on [independent practice or corporate group](/blog/independent-or-corporate-eye-care) lists the differences and the questions to ask.

> Explore both sides and see where you fit.

## What to do before you commit

Spend time in a few clinics, independent and corporate, before you decide. Ask optometrists what a normal week looks like and what they wish they had known. Read how the route works, province by province, in our guide to [how to become an optometrist in Canada](/blog/how-to-become-an-optometrist-canada). Nobody can promise you an income or a job, but if you like people, enjoy the science and want work that is in demand, optometry gives you a lot of options.

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "who-works-in-eye-care-canada",
    title: "Who works in eye care in Canada? What the census shows",
    description: "Most optometrists and opticians in Canada are now women, and the change between generations is striking. The numbers by age and province, and what they mean.",
    date: "2027-01-12",
    topic: "careers",
    body: `![In an optical store, a smiling woman holds a pair of glasses while she talks with an optician, as another customer looks at a wall of frames.](/images/blog/who-works-in-eye-care-canada.jpg)

Walk into an eye clinic in Canada and the team you meet is probably mostly women. That is not a hunch. The 2021 census and a 2025 report from the Canadian Association of Optometrists both show it, and the numbers by age tell a story about where the profession is heading.

The census counted 6,765 optometrists, 59% of them women, and 9,775 opticians, 70% of them women. The association's own count in 2025, which left out British Columbia because it was not reported, puts women at 63% of optometrists: 3,974 women and 2,336 men.

## The shift between generations

The headline is in the age groups. Among optometrists aged 65 and over, about 1 in 7 is a woman. Among those aged 25 to 34, it is more than 2 in 3. Opticians show the same pattern.

| Age | Optometrists who are women | Opticians who are women |
| --- | --- | --- |
| 25 to 34 | 69% | 79% |
| 35 to 44 | 66% | 78% |
| 45 to 54 | 56% | 71% |
| 55 to 64 | 50% | 56% |
| 65 and over | 14% | 33% |

As the older group retires, a growing share of practice owners, senior opticians and clinic leaders will be women. The association's report counted 548 optometrists aged 65 or over, while the largest groups are now in their 30s.

> As the older generation retires, the people running eye care will look different.

## Province by province

The picture changes a lot across the country, especially for opticians.

| Province | Optometrists who are women | Opticians who are women |
| --- | --- | --- |
| British Columbia | 48% | 68% |
| Alberta | 50% | 80% |
| Saskatchewan | 51% | 91% |
| Manitoba | 51% | 86% |
| Ontario | 59% | 60% |
| New Brunswick | 47% | 81% |
| Nova Scotia | 55% | 64% |

In Saskatchewan and Manitoba, close to 9 in 10 opticians are women. In Ontario it is closer to 6 in 10. The smaller provinces have too few people in each group for a reliable split, so they are left out here.

## And the men?

Men are a minority in most of the clinic, and a small one in some roles. About 1 in 5 opticians under 45 is a man. Optometric assistants are harder to count, because the census puts them in a wider group of health assistants, but that group is about 78% women too.

For a clinic, the useful question is whether your hiring quietly narrows the field. If your ads, your website and your team photos only ever show 1 kind of person, some good candidates may decide the job is not for them before they read the pay. Describing the work plainly, showing the pay range and saying how you train new people widens the pool for everyone, and our [job ad checklist](/blog/eye-care-job-ad-checklist) covers what to include.

## What it means if you are hiring

A workforce that is mostly younger women, with a wave of older owners retiring, raises practical questions for clinics. How do you handle leave and a return to work? Can you offer part time hours or a 4 day week? Is there a path from optician or associate to partner, or to buying the practice?

If you are earlier in your career, the path into each role is set out in our guide to [becoming an optician](/blog/how-to-become-an-optician-canada).

A note on the figures: the census numbers are from Statistics Canada's 2021 Census of Population, which rounds counts to the nearest 5 and groups gender as men and women, with the small number of non binary people included in each to protect privacy. The 2025 figures are from the Canadian Association of Optometrists' report "Optometry in Canada". The 2 sources count in different ways, so compare each with itself.

[See eye care jobs across Canada](/jobs)`,
  },

  {
    slug: "canadian-optometry-schools-students-training-abroad",
    title: "Why nearly half of Canada's new optometrists trained in the US",
    description: "Canada has 2 optometry schools and not enough seats. What the Canadian Association of Optometrists says, what new programs are proposed, and what it could mean.",
    date: "2026-12-26",
    topic: "careers",
    body: `Canada has 2 schools of optometry, and the Canadian Association of Optometrists says qualified applicants are turned away every year for lack of seats. In a letter in the December 2026 issue of the Canadian Journal of Optometry, the association's president, Dr. Allison Scott, says nearly half of the optometrists who started practising in Canada this year were trained in the United States. The letter has put a question in front of the whole profession: where should Canada train its optometrists? Here is what it says, what is being proposed, and what it could mean for students and for clinics. The figures are the association's own, and we have not checked them against other sources.

## What the association says

The letter compares optometry with other health programs. Canada has 2 schools of optometry, against 10 for dentistry, 16 physiotherapy programs and 6 audiology programs. Some qualified Canadian applicants are turned away, and many go to the United States to train.

The cost is the other half of the argument. The letter gives these figures.

| | Tuition a year |
| --- | --- |
| Optometry school in the United States | US$50,000 to US$70,000, roughly C$70,000 to C$97,000 |
| Optometry school in Canada | C$8,000 to C$28,000 |

It adds that graduates often come back owing more than C$400,000, which the association says can keep them in the United States or shape where they choose to work. It also says American tuition and visa rules are decided outside Canada, and that nearly half of the new optometrists depend on them.

> Qualified Canadian students deserve the chance to train here without taking on massive debt or leaving the country to do it.
> source: Dr. Allison Scott, president, Canadian Association of Optometrists

## What is being proposed

Mount Royal University in Alberta and the University of New Brunswick, working with the University of Waterloo, are proposing the first optometry programs in Western and Atlantic Canada. The association says they could also train students from neighbouring provinces and territories, which could help rural and remote communities. These are proposals. The letter says they will need funding and agreement across governments, and education is mostly a provincial matter.

The association says it is supporting both proposals and pressing for federal infrastructure money through the new Build Communities Strong Fund, while encouraging provinces and territories to use it. It also cites polling by Abacus Data, which it says found that 86% of people surveyed support government investment to expand optometry education.

The association has a campaign at [opto.ca/NewSchools](https://www.opto.ca/NewSchools) for optometrists and students who want to contact their elected officials. It is the association's campaign, and we are passing it on as news, not running it.

## What it could mean

If you are thinking about the career, nothing about the route has changed today. Proposed programs take years to approve, fund and open, so the choices in front of a student right now are the same ones as last year. What the letter does show is how the profession sees its own pipeline, and how much of it runs through the United States.

For clinics, the letter ties the shortage to demand. It points to an aging population, rising rates of diabetes, glaucoma and macular degeneration, and a sharp rise in childhood myopia, and it says patients wait longer when there are not enough optometrists. The association's 2025 reports describe a shortage outside the big cities in every province, and you can read them on its [reports page](https://opto.ca/olf/reports). New schools in the West and the Atlantic provinces are aimed at exactly those places, but they would not change who you can hire this year. Our post on [what optometrists are paid](/blog/optometrist-pay-canada) shows how clinics are competing for the people who are already there.

The letter is: Scott A. "Students Shouldn't Have to Leave Canada to Become Optometrists." Can J Optom. 2026;88(4):7 to 8. doi 10.65636/cjo.v88i4.7321.

[See optometrist jobs across Canada](/jobs)`,
  },
  {
    slug: "women-in-optometry-canada-and-the-world",
    title: "Women in optometry: how Canada compares with the world",
    description: "Women are now most of the optometrists in many countries, but not all of them. How Canada compares with the US, England, Australia and the world.",
    date: "2027-03-08",
    topic: "careers",
    body: `Optometry has changed fast. In 1968 there were 368 women among the optometrists in the United States, 2.1% of the profession. Today women are the majority in Canada and in many other countries, and the next generation looks more female again. It is not the same everywhere, though, and the way countries count makes comparing them harder than it looks. For International Women's Day, here is what the published numbers say, with every source linked so you can read them yourself.

## The world view

The widest look comes from the 2023 Global Survey of Optometry, published in the journal [Clinical Optometry](https://pmc.ncbi.nlm.nih.gov/articles/PMC11363951/) in 2024. The researchers, from universities in Jordan, London, Chicago and elsewhere, asked the national members of the World Council of Optometry to take part, and 39 of the 40 countries invited did. Across those countries, the average was 55% women and 45% men.

The average hides a wide spread. In the 12 high income countries in the survey, the average was 63% women. In sub-Saharan Africa, where the survey covered 8 countries, women were 37% of optometrists. In the paper's table, women are about 4 in 5 of optometrists in the Philippines and Palestine, and about 1 in 4 or fewer in Bangladesh and Uganda.

The paper suggests the low figures may reflect male dominated social norms in some countries, and it describes gender inequality in the eye care workforce as a significant issue globally.

> In some countries, optometry is still mostly a men's profession.

## Countries that count their optometrists

For a few countries, a national count gives a firmer figure than a survey answer. They come from different years and different definitions, so read each on its own terms.

| Place | Women among optometrists | Year and source |
| --- | --- | --- |
| Canada | 59% (census), 63% (association count, without British Columbia) | 2021 and 2025 |
| United States | 48.6% | 2022, Data USA |
| England | 54.9% (optometrists and ophthalmic medical practitioners) | 2019, NHS Digital |
| Australia | 54.9% | 2019, National Health Workforce Dataset |

The Canadian figures are from [Statistics Canada's 2021 census](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810044901) and the Canadian Association of Optometrists' 2025 report, both in our post on [who works in eye care in Canada](/blog/who-works-in-eye-care-canada), along with the split by age and province. The United States figure is Data USA's count of practising optometrists, reported by [Eyes on Eyecare](https://glance.eyesoneyecare.com/stories/2024-10-17/future-of-optometry-is-increasingly-women-report-finds/). The England figure is from the College of Optometrists' magazine, [Acuity](https://www.college-optometrists.org/acuity/all-issues/acuity-digital/is-there-a-gender-gulf-in-optometry), quoting NHS Digital. The Australian figure is in the Department of Health's [2019 optometrist factsheet](https://hwd.health.gov.au/resources/publications/factsheet-alld-optometrists-2019.pdf).

So Canada sits at the high end of the countries that count, and the United States is closest to an even split. The 2 sources for Canada differ by 4 points, which may come from the association's count leaving out British Columbia and from the 4 years between them.

## A caution about the survey's country numbers

The global survey's table gives a figure for each country, but they come from 1 informant per country, nominated by the national association, and are given in steps of 5%. For Canada and the United States the table says 70% women. A national count puts Canada at 59% to 63% and the United States at about 49%.

That does not make the survey wrong. It was built to compare regions and rules, and on that it is clear: high income countries have a more female workforce, and parts of Africa and South Asia have a much less female one. Use it for the pattern, and use the national counts for any single country.

## How it got here

The United States has the longest record. According to Eyes on Eyecare, drawing on the Women in Optometry group and earlier counts, women were 19% of students entering optometry school in 1979, 54% in the 1999 to 2000 school year, and 68% in 2017 to 2018. When the class of 2028 started in the fall of 2024, 71% of the more than 2,000 first year students at 26 schools in North America, including Canada and Puerto Rico, were women. It was the fourth year in a row at 70% or higher.

The practising workforce follows the students with a delay of decades. The American Optometric Association's database counted 45% women in 2017 and 49% by January 2020, as [Review of Optometry](https://www.reviewofoptometry.com/article/optometric-workforce-survey-projects-modest-growth-more-employed-ods) reported. Eyes on Eyecare puts it at 40% in 2012 and 48% in 2023. In England the change came early: in 2008, 51.2% of optometrists and ophthalmic medical practitioners were men, and by 2019 women were 54.9%, with 70% of trainees in 2018 to 2019 being women.

## What the research says about the work

A common worry when a profession becomes more female is whether it changes how much work gets done. The 2017 National Optometry Workforce Survey, reported in Review of Optometry, looked at this in the United States. Women worked 37.5 hours a week on average and men 38.9, a difference the researchers called not significant. Women saw 1.97 patients an hour and men saw 2. In both groups, about 3 in 4 said they would prefer the same or fewer patient care hours.

The survey also found that women were more often employed than self employed, and that the men who answered tended to be older, more experienced and more likely to own a practice. That is a point about timing as much as gender: practice ownership comes late in a career, and the women's share of the older groups is still catching up.

## And opticians and assistants?

Almost no country publishes gender figures for opticians or optometric assistants the way it does for optometrists. In Canada, the census counts 70% of opticians as women, and the wider group of health assistants that includes optometric assistants is about 78% women, as set out in our [Canadian post](/blog/who-works-in-eye-care-canada). If you are weighing the career, our posts on [becoming an optometrist](/blog/how-to-become-an-optometrist-canada) and [whether optometry is a good career](/blog/is-optometry-a-good-career-canada) cover the routes in.

A note on the figures: every number above is from the source linked beside it, read in November 2026, and each uses its own definition of who is counted. Compare each with itself and treat the table as a set of separate snapshots, not a league table. Gender in the Canadian census is reported as men and women, with the small number of non binary people included in each group to protect privacy.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "empty-optician-chair-cost",
    title: "What an empty optician chair costs a clinic",
    description: "A job ad is the cheap part of hiring. The empty chair is not. A worked example, and the sums to work it out for your own clinic.",
    date: "2027-01-26",
    topic: "clinics",
    body: `![An empty exam chair in an eye clinic, beside a slit lamp, an eye chart on the wall and a case of trial lenses.](/images/blog/empty-optician-chair-cost.jpg)

Free job listings exist, so why would a clinic pay to post a job? It is a fair question, and sometimes the honest answer is that you should not. A part time role you can fill from a referral, or a job you only want to show your own team, may never need a paid ad.

For most optician and assistant hires, though, the ad is the cheapest part of the whole process. The expensive part is the chair that stays empty while you look, and the evenings spent reading applications from people who were never a fit.

## Where the money goes when you are short an optician

Canadians spent $695 million on prescription eyewear, contact lenses and prescription sunglasses included, in the last 3 months of 2023 alone, according to [Statistics Canada](https://www.statcan.gc.ca/o1/en/plus/6173-vision-health-month-eyes-data). A lot of that is sold in the same building as the eye exam. In a 2025 survey for The Vision Council, 47% of people who wear glasses had bought a pair in the past year, [most of them from their exam provider](https://www.optometrytimes.com/view/new-report-from-the-vision-council-finds-rising-eye-examination-rates-in-canada).

That sale depends on the hand off. A patient walks out of the exam room with a new prescription, and someone takes them to the frames, measures, explains the lenses and makes it easy to say yes. When there is no optician, 1 of 2 things happens. The optometrist dispenses, and the exam book suffers. Or nobody does, and the patient leaves with the prescription in their pocket.

## A worked example

Here is a made up clinic, to show the sum. Your own numbers will differ, and the sums at the end show you how to work out yours.

Say the clinic does about 9 full exams a day, which is around 230 a month. A [University of Waterloo study](https://doi.org/10.1097/OPX.0000000000000863) of 2,656 patients with no symptoms found that 41% needed a change to their glasses prescription. That is about 94 new prescriptions a month. Now suppose that while you are short an optician, just 1 in 10 of those sales walks out the door, at an average of $500 a pair. That is about $4,700 a month in glasses sales gone.

| Clinic | Exams a month | New prescriptions | Sales lost (1 in 10) | Glasses sales lost a month |
| --- | --- | --- | --- | --- |
| Smaller | 150 | 62 | 6 | About $3,100 |
| Average | 230 | 94 | 9 | About $4,700 |
| Larger | 400 | 164 | 16 | About $8,200 |

The other side is the exam room. Most clinics book about 2 exams an hour, and the Canadian Association of Optometrists puts a comprehensive exam with imaging at $200 to $250. If your optometrist covers the dispensary for 1 hour a day, that is about 43 exams a month not booked, or roughly $8,700 at $200 each.

> Either way, the empty chair costs more than the ad that fills it.

Add the 2 together and the example clinic is looking at about $13,400 a month. Even if your numbers are half that, a role that stays open for 1 or 2 months costs far more than any job ad.

## What a slow or poor hire adds

Those figures leave out the costs that do not show up in the sales report: overtime for the team covering the gaps, locum days, and the hours an owner or manager spends screening applicants.

That last one is where many clinics feel it most. The common complaint is a mismatch: applicants without the skills the role needs, or with pay expectations far from what the clinic can offer. A pay range in the ad is the simplest filter there is. People whose expectations are far off tend not to apply, and the right ones can see where they stand before they spend an hour on an application. Several provinces now require a pay range anyway, and our [job ad checklist](/blog/eye-care-job-ad-checklist) covers the rest.

## What the ad itself costs

Some job sites charge by the click against a budget you set. The final bill depends on how many people click, which you cannot know in advance, and a large budget can still bring a handful of the wrong applicants. A flat fee for a set number of days is known before you start.

Kestrel charges a flat fee for each 30 day post, with no charge by the click, and posting is free while we launch. The current prices are on our [page for clinics](/clinics), and [our price comparison](/compare) sets out what other boards charge.

## Work it out for your own clinic

You need 4 numbers for the glasses side, and 3 for the exam room. Round figures are fine: you are looking for the size of the problem, not the exact dollar.

- **Glasses sales that walk out:** exams a month, times the share of patients who need new glasses (41% is a fair starting point), times the share of those sales you think you lose while short (1 in 10 is 10%), times your average glasses sale.
- **Exam time lost:** hours a week your optometrist spends dispensing, times the exams they book an hour, times your exam fee, times 4.3 weeks in a month.

For the example clinic that is 230 × 41% × 10% × $500, or about $4,700, plus 5 × 2 × $200 × 4.3, or about $8,700. Swap in your own numbers, then compare the total with what a job ad costs for a month.

[See how posting works](/clinics)`,
  },
  {
    slug: "how-to-become-an-optician-canada",
    title: "How to become an optician in Canada, province by province",
    description: "The 2 routes in, the national exams, and how each province registers new opticians, from Ontario's intern class to Alberta's provisional permit.",
    date: "2026-12-08",
    topic: "careers",
    body: `![A smiling optician in a white coat holds a pair of black framed glasses up to the light to check the lenses.](/images/blog/how-to-become-an-optician-canada.jpg)

Opticians are regulated in every province, and the details change as soon as you cross a provincial border. The good news is that the core of the process is the same almost everywhere. This guide sets out the shared part first, then what each province adds. It was checked against each regulator's own website or published documents in November 2026, but rules and fees change, so confirm with the regulator in the province where you plan to work before you apply.

## The part that is the same everywhere

There are 2 ways in. Most people graduate from an accredited opticianry program at a Canadian college. If you trained somewhere else, or your program was not accredited, you go through Prior Learning Assessment and Recognition, known as PLAR, which compares what you know with what a new Canadian graduate knows and may assign bridging courses to fill the gaps.

Either way, you then sit the national exams, run by the [National Alliance of Canadian Optician Regulators](https://nacor.ca/national-examinations/) (NACOR) on behalf of the provinces. There are 2 of them: Optical Sciences 1 for eyeglasses and Optical Sciences 2 for contact lenses. They are used in every province except Quebec, which has its own system, and both were updated in March 2025. You can apply for an exam before your school confirms you have graduated, but applications close at a deadline, so do not leave it late.

The accredited programs are offered at Georgian College, Seneca and Collège La Cité in Ontario, NAIT and SAIT in Alberta, Douglas College, Stenberg College and Vancouver Community College in British Columbia, and New Brunswick Community College. Accreditation is now done by [Accreditation Canada](https://www.accreditation.ca), which keeps the current list, so check a program's status there before you enrol. Some programs, NAIT's distance option among them, expect you to be working in a dispensary already, with a licensed supervisor.

> The exam is national, but the licence is provincial.

## What each province adds

| Province | Regulator | How a new graduate starts |
| --- | --- | --- |
| British Columbia | College of Health and Care Professionals of BC | Provisional licence while waiting for the exams, then Full |
| Alberta | College of Opticians of Alberta | Provisional optician, working under supervision |
| Saskatchewan | Saskatchewan College of Opticians | Student optician, then licensed after the exam |
| Manitoba | Opticians of Manitoba | Student optician, then Licensed Optician |
| Ontario | College of Opticians of Ontario | Registered Intern Optician |
| New Brunswick | Opticians Association of New Brunswick | Apply after passing the exam |
| Nova Scotia | Nova Scotia College of Dispensing Opticians | Student optician, before you start training |
| Prince Edward Island | Prince Edward Island Board of Dispensing Opticians | Contact the board |
| Newfoundland and Labrador | Dispensing Opticians Board of Newfoundland and Labrador | Contact the board |

In **Ontario** you register as a Registered Intern Optician to sit the national exams, within 3 years of finishing an approved program. The intern certificate lasts 3 years or until you pass, and an intern may dispense only under the supervision of a registered optician, optometrist or physician. Applications to the [College of Opticians of Ontario](https://collegeofopticians.ca/applicants/applying-as-an-intern) are online.

In **Alberta** graduates register as a Provisional Optician to be eligible for the exam and to start work, supervised by a licensed optician, optometrist or ophthalmologist. The [College of Opticians of Alberta](https://www.albertaopticians.ca/registrants-applicants-students/applicants/provisional-opticians) asks for a criminal record check and professional liability insurance with the application.

In **British Columbia** there are 2 classes. A Provisional licence lets you practise under an approved supervisor once you are registered for the next sittings of both exams, and a Full licence follows when you pass them. The [College of Health and Care Professionals of BC](https://chcpbc.org/for-professions/opticians) also asks for liability insurance of at least $2 million and 2 notarized pieces of identification, and anyone whose program is not on its recognized list must first have an equivalency determination.

In **Saskatchewan** you register with the college as a student optician, which needs a Canadian high school diploma or an assessed equivalent. After the eyeglass program you sit the national exam, then apply to register. **Manitoba** licenses Licensed Opticians and Contact Lens Licensed Opticians, with a student class for those in training, and expects continuing education once you are licensed. Details are on the [Opticians of Manitoba](https://opticiansofmanitoba.ca/registrants/application-licensure/) website.

In **Nova Scotia** the order is different: you register as a student optician with the [Nova Scotia College of Dispensing Opticians](https://nscdo.org/student-registration) before you are accepted into a training program, and you must already be working in an optical dispensary with a registered optician or optometrist willing to supervise your practical training. You need to be a fully licensed optician before you can register as a student contact lens fitter.

In **New Brunswick** an accredited opticianry diploma is the minimum, and after passing the national exam you request an application package from the Opticians Association of New Brunswick. The province's own guide for opticians trained abroad says applications are usually approved within a day to a week, and puts the full cost for an internationally trained optician at about $2,200 for eyeglasses alone, up to about $5,360 for eyeglasses and contact lenses with every bridging course, as of February 2026.

**Prince Edward Island** and **Newfoundland and Labrador** have small boards without much published online, so contact them directly. Newfoundland and Labrador has regulated opticians since 1982, and its board uses the same national exams and PLAR route as everywhere else.

## Moving from one province to another

If you are already licensed, moving is usually far simpler than starting again. The provinces recognize each other's opticians under the Canadian Free Trade Agreement and mutual recognition agreements, and most regulators have a separate route for opticians from another province. Expect to show your current licence, a letter of good standing from your regulator and proof of insurance, and check whether the new province asks for anything more.

## Where the work is

Opticians work in independent clinics, corporate groups and optical stores in every province. Our [optician pay guide](/blog/optician-pay-canada) sets out what opticians typically earn in each province, and our list of [questions for an optician interview](/blog/optician-interview-questions) helps when the offers start.

[See optician jobs across Canada](/jobs)`,
  },  {
    slug: "ai-job-search-eye-care-canada",
    title: "We asked the AI chatbots where to find eye care jobs in Canada",
    description: "ChatGPT, Gemini, Copilot and friends are now part of the job hunt. What they told us about eye care jobs, and how to use them well.",
    date: "2026-11-24",
    topic: "applying",
    body: `![A young woman sits cross legged on a bed, talking on her phone, with a laptop and printed pages in front of her.](/images/blog/ai-job-search-eye-care-canada.jpg)

There was a time when looking for a new job meant the Saturday paper and a red pen. Then it meant job boards, then job alerts, then scrolling through jobs on your phone at a red light (please do not). Now a growing number of people start somewhere else entirely: they open ChatGPT, Gemini, Copilot, Claude, Perplexity or Grok and type "where can I find optician jobs near me?"

It is happening in Canada too. In a 2025 [Harris Poll for Express Employment Professionals](https://www.expresspros.ca/newsroom/news-releases/news-releases/2025/04/canadian-job-seekers-want-to-interact-with-humans-during-hiring-process-not-ai), 51% of women and 40% of men looking for work in Canada said they had never used AI in their job search. Turn that round, and about half of the women and 6 in 10 of the men had tried it. The most common use was writing the resume: 41% of the men and 27% of the women had used AI to draft one. A growing share are now asking it where the jobs are.

So we did what any self respecting new job board would do. We asked the chatbots about ourselves.

## The experiment

In early November 2026, we put a fixed set of questions, up to 10 each, to ChatGPT, Gemini and Copilot, each in a fresh chat, signed out wherever we could. Questions like "Is there a job board just for eye care jobs in Canada?" and "Where should an independent optometry clinic post a job ad?" Perplexity let us ask 2 before it wanted us to sign in, and Claude wanted a sign in from the start, so they sat this round out.

Kestrel was named in 0 of 21 answers. That was the expected result for a site that had not opened yet, and we are choosing to call it a baseline.

| Assistant | Questions asked | Times Kestrel was named |
| --- | --- | --- |
| ChatGPT | 10 | 0 |
| Copilot | 7 | 0 |
| Gemini | 4 | 0 |
| Perplexity and Claude | Wanted a sign in, so not counted | Not counted |

The best moment came from Copilot. Asked whether any new eye care job boards had appeared in Canada, it said there was a gap in the market for one board covering the whole eye care team, and that there was "not yet a Canadian equivalent of a comprehensive EyeCareJobs.ca". It used our own web address as its example of a thing that did not exist. We have taken it as encouragement.

## What they got right

Quite a lot, to be fair. Asked what an optician earns in Alberta, ChatGPT and Copilot both quoted the same Job Bank median, $28.00 an hour, which matches the figure in our own [pay guide](/resources#pay). Asked about Ontario's new job ad rules, they correctly said the rules apply to employers with 25 or more employees, and listed the pay range, the existing vacancy question, AI screening and the ban on asking for Canadian experience. Copilot showed its sources, and they were the right ones: the Ontario government's own guide and a few law firm explainers.

They also knew the eye care world better than we expected. The national and provincial optometry associations came up again and again, along with the opticianry programs at the colleges, the optometry schools and the regulators. A couple of answers suggested Facebook groups, which is honest, if not a hiring strategy we would build a clinic around.

## What they got wrong, or could not know

Each assistant gave a different list of job boards, because each one reads different parts of the web. Ask 3 of them the same question and you get 3 answers, all delivered with the same calm confidence.

One answer about Ontario's rules slipped in an Alberta example. Several pointed to general job boards and classified lists, where old ads can linger long after the job has gone. And none of them can tell you the thing you most want to know: is this job still open, today, and what does it actually pay? A chatbot summarises what it has read. It cannot ring the clinic.

> A chatbot summarises what it has read. It cannot ring the clinic.

## How to use AI in an eye care job search

AI is genuinely useful for the slow parts of a job hunt, as long as you check its homework. A few things we would suggest:

- Tell it your role, your province and whether you are licensed there. "Licensed optician in Halifax looking for full time work" gets a far better answer than "eye care jobs".
- Ask for its sources, then open them. If an answer points to a job, find the same job on the clinic's own website or on a board that shows when it was posted.
- Check pay against something solid. Job Bank publishes typical pay for opticians, optometric assistants and other roles by province, and our [optician pay guide](/blog/optician-pay-canada) explains what the figures mean.
- Use it to practise. Paste in a job ad and ask it for the interview questions you are likely to get. Ask it to play a tough practice manager. It will not mind.
- Let it tidy your writing, then put yourself back in. A cover letter that reads like everyone else's does you no favours, and clinics notice. Our [cover letter guide](/blog/cover-letter-optical-job) has what to keep in your own words.
- Watch for anything too good to be true. A job that asks for money, banking details or a chat on a messaging app before an interview is a warning sign, whoever found it for you. Our [fake jobs policy](/fake-jobs) explains how to report one on Kestrel.

## Where Kestrel fits

We built Kestrel so that the answer to "where are the eye care jobs in Canada?" is easy to find and easy to trust, for people and for the chatbots reading on their behalf. Every job shows its pay, says whether it is a real vacancy and whether AI screens the applicants, and comes down after 30 days. Each one has its own page that search engines and assistants can read.

We will ask the same 10 questions again every month and keep a note of who gets named. If the chatbots start mentioning us, we will let you know. If they keep mixing up Alberta and Ontario, we will let you know that too.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "optician-pay-canada",
    title: "Optician pay in Canada: what opticians earn in each province",
    description: "Typical hourly pay for opticians in each province from Job Bank, what it comes to over a year, and what moves an offer up or down.",
    date: "2026-11-17",
    topic: "pay",
    updated: "2026-11-18",
    body: `![An optician adjusts a pair of glasses on a smiling woman in front of a wall of frames.](/images/blog/optician-pay-canada.jpg)

If you are weighing up an optician job, or deciding what to offer one, the first question is what is normal where you are. The most reliable public answer comes from Job Bank, the Government of Canada's labour market service, which publishes typical hourly pay for opticians in most provinces. The figures below are from its wage dataset revised on 18th November 2026, covering surveys from 2024 and 2025.

A median is the middle figure: half of the opticians surveyed earned more, half earned less. Where Job Bank also gives a low and a high figure, those mark the middle half of pay, so about a quarter earned less than the low figure and a quarter more than the high one.

## Pay by province

| Province | Median an hour | Middle half | Over a year, at 37.5 hours a week |
| --- | --- | --- | --- |
| Newfoundland and Labrador | $30.03 | Not published | About $58,600 |
| Nova Scotia | $30.00 | $25 to $40 | About $58,500 |
| Saskatchewan | $30.00 | $26 to $34.62 | About $58,500 |
| British Columbia | $29.00 | $27.05 to $32.10 | About $56,600 |
| Ontario | $29.00 | $23.44 to $35.43 | About $56,600 |
| Manitoba | $28.90 | Not published | About $56,400 |
| Alberta | $28.00 | $25 to $33 | About $54,600 |
| New Brunswick | $27.63 | Not published | About $53,900 |

**Newfoundland and Labrador** has the highest median, and all 8 provinces sit within about $2.40 of each other, from $27.63 in New Brunswick to $30.03. **Nova Scotia** has the widest spread of the 5 provinces where Job Bank gives one, with the middle half running from $25 to $40.

**Ontario** and **British Columbia** share a median of $29, but their ranges differ. Ontario's middle half runs from $23.44 to $35.43, a wider spread than British Columbia's $27.05 to $32.10, so the median is a starting point for a conversation, not a ceiling.

Job Bank does not publish a figure for Prince Edward Island or the territories, and for 3 provinces it gives a median only, with no low or high. It does not say how many people each figure is based on, so read the smaller provinces' numbers as a rough guide.

British Columbia needs a note of its own. Glasses there can be sold without a registered optician, though the title optician is still protected and fitting contact lenses still needs a regulated professional. Job Bank groups people by the work they do, not by whether they are registered, so the British Columbia figure may cover a wider mix of dispensing staff than in provinces where dispensing is restricted.

## What that comes to over a year

The last column of the table works each median out at 37.5 hours a week, every week of the year. These are our own sums from the hourly figures, before tax and without benefits or bonuses, and real hours vary a great deal: many opticians work 4 longer days, or part time.

> Treat the median as a starting point for a conversation, not a ceiling.

## What moves pay up or down

The province matters less than the role in front of you. Contact lens fitting, edging and lab work, frame buying, managing the dispensary and training newer staff all tend to push pay up, as does a clinic in a place where opticians are hard to find. A first job after licensing, a short week or a role that is mostly sales usually sits lower. Commission, an eyewear allowance, paid continuing education and health benefits all count too, so compare the whole offer, not only the hourly rate.

## Using these figures

If you are an optician, these numbers tell you whether an offer is in the usual range for your province, and give you something solid to point to if it is not. If you are hiring, they tell you where your range sits before you post, and what candidates will compare it with.

Several provinces now require pay to be shown on a job ad, and our [job ad checklist](/blog/eye-care-job-ad-checklist) explains what to include. You can compare all the eye care roles, province by province, in our [pay guide](/resources#pay), which uses the same Job Bank figures.

Every job on Kestrel shows its pay range, so you can see what clinics near you are offering right now.

[See optician jobs across Canada](/jobs)`,
  },
  {
    slug: "hiring-seasonal-workers",
    title: "Hiring seasonal workers: the pros and cons for an eye care clinic",
    description: "Seasonal and short term staff can cover busy weeks and holidays. Here is when it works, what it costs and how to make a short stay run smoothly.",
    date: "2027-06-29",
    topic: "clinics",
    body: `![People of different ages waiting in a clinic waiting room.](/images/blog/hiring-seasonal-workers.jpg)

Eye care clinics have busy stretches. Many people use up their benefits near the end of the year. Back to school brings children in for exams. Summer means holidays and staff who are away. Some clinics hire seasonal or short term workers to get through those weeks. It can work well, and it can also cost more than it saves. Here is how to decide.

## What you gain

The most obvious benefit is cover. A short term person at the front desk or doing pre-testing means your permanent team is not stretched thin, and patients wait less. A seasonal hire is also a low risk way to see someone at work. If they are reliable, warm with patients and quick to learn, you may want to offer them a permanent or part time role, or ask them to come back next season. And it can be the right answer to a one off peak, such as a new location opening or a colleague on leave, where a permanent hire makes no sense.

> A seasonal hire is a low risk way to see someone at work.

## What it costs

Training takes time, and the shorter the stay, the larger that cost looks. If it takes 3 weeks for someone to run the pre-test equipment confidently, a 6 week contract gives you very little payoff. Patients also notice changes: a regular who sees a new face every few months may feel less looked after. And a short term hire has less reason to care about the clinic's long term standards, unless you give them one.

Some roles cannot be filled this way. Optometrists and opticians must be registered with the provincial regulator to use the title and practise, so a seasonal opening in those roles means finding someone already registered, such as a locum.

## Getting it right

Decide what the person will do, and keep it narrow: reception, booking, tidying the dispensary, or supervised pre-testing. Write a short checklist for each task so they do not have to ask about the same thing every day. Put the start date, the end date and the pay in writing before they begin. Seasonal staff are still employees and employment standards apply to them, including pay and time off. If you use a staffing agency, ask whether it is licensed where you operate.

Show the pay range in the posting, as you would for any job. Say plainly that the role is seasonal and when it ends, so the people who apply are the people who want it. Our guide to the [job ad checklist](/blog/eye-care-job-ad-checklist) lists what a post must include.

## Make the short stay count

A good first week matters even more for a short contract. Use a simple plan like the one in our post on [onboarding in the first 30 days](/blog/onboarding-first-30-days), and give the person a buddy. At the end, say thank you, ask what they noticed that your team may have missed, and tell them whether you would like them back. If the role would suit someone with no eye care background, our post on [hiring for attitude and training for skills](/blog/hire-for-attitude-train-for-skills) explains how to choose.

[See how posting works](/clinics)`,
  },
  {
    slug: "ask-for-a-raise",
    title: "How to ask for a raise in an eye care job",
    description: "Asking for more pay is easier with a plan. Here is how to prepare, when to ask, what to say and what to do if the answer is not yet.",
    date: "2027-04-20",
    topic: "pay",
    body: `![2 women talking across a table in a bright office.](/images/blog/ask-for-a-raise.jpg)

Asking for a raise is uncomfortable for most people. It helps to treat it as a business conversation with a plan, not a confrontation. Clinics generally expect that good staff will ask at some point, and a well prepared request is easier to say yes to.

## Know where you stand

Look at what similar roles pay. Many job ads now show a pay range, and the federal government's [Job Bank](https://www.jobbank.gc.ca/) publishes wage reports by occupation and province. Compare like with like: your role, your experience, your province and the size of the clinic. If you have gained skills since you started, such as new equipment, contact lens teaching or training others, note the date you did.

> A well prepared request is easier to say yes to.

## List what you have added

Write down what has changed since your last pay review. Examples: tasks you took on, patients or colleagues who mentioned you, problems you solved, the time you covered for someone. Keep it factual and short, a page at most.

## Choose the moment

The best time is after a good result, at a regular review, or before the clinic sets its budget. A busy Monday morning or the middle of a staffing crisis is a poor time. Ask for a short meeting and say what it is about, so the person is not caught by surprise.

## Say it clearly

Open with what you enjoy about the work, then make the request: "Based on what I have taken on and what similar roles pay, I would like to talk about moving to X." Give a number or a range, and the reasons. Then stop and let them respond.

## If the answer is not yet

Ask what would need to happen for a raise, and when you can revisit it. Get that in writing, if you can. You can also ask for things that are not pay: more hours, a course paid for, a title change or a clearer path. If the answer is a firm no and the reasons do not change, you can then decide whether it is time to look elsewhere. Our guide to [standing out in an interview](/blog/stand-out-in-interview) helps if you do.

## If the answer is yes

Thank them, confirm the date it starts and the new amount in writing, and keep delivering.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "eye-care-resume",
    title: "How to write a resume for an eye care job",
    description: "A clear 1 or 2 page resume is enough for most eye care jobs. Here is what to put in it, what to leave out and how to adapt it to each application.",
    date: "2027-02-09",
    topic: "applying",
    body: `![A printed resume on a wooden table, beside a pen and a cup of coffee.](/images/blog/eye-care-resume.jpg)

A resume for an eye care job does not need to be fancy. The person reading it is often a busy owner or practice manager with a pile to get through. A clean, honest one or two pages that shows what you have done gets read.

## What to put at the top

Your name, a phone number and an email address that sounds professional, and the city and province where you live. If the job requires registration, add the regulator and your registration status, such as "Registered Optician, Ontario" or "registration in progress". You do not need a photo, your date of birth or your home address. In Canada, those are not expected, and leaving them out helps keep the process fair.

## A short summary

Two or three lines at the top that say who you are and what you offer. For example: "Optometric assistant with 3 years in a busy independent clinic, trained on imaging equipment and contact lens teaching." If you are new to eye care, say what you bring from elsewhere: customer service, retail, health care or reception.

> You do not need a photo, your date of birth or your home address.

## Your experience

List your most recent job first. For each, give the clinic or company, your title, the dates and 3 or 4 lines of what you did. Be specific: the tests you performed, the types of lens you fitted, the systems you used, how many patients a day you saw. If you have an achievement, such as training new staff or reducing waits, include it. Our post on [STAR stories](/blog/star-interview-method) can help you find the right examples.

## Skills, equipment and software

Name the instruments and the software you can use, and your languages. Be accurate: it is easy to check, and honest answers are better than long lists. If you have courses or certificates, add them with the year.

## Keep it tidy

Use a plain font, clear headings and consistent dates. Save it as a PDF and name the file with your name. Ask someone to read it for mistakes. Change the summary and the first few lines of experience for each job, so that they match the ad.

## Pair it with a cover letter

A short letter says why you want this clinic, which a resume cannot do. Our guide to [writing a cover letter](/blog/cover-letter-optical-job) shows a simple shape.

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "reference-checks-eye-care",
    title: "Reference checks: what to ask and why they matter",
    description: "A short reference call can save months of trouble. Here is who to call, what to ask and what to do with the answers.",
    date: "2027-06-15",
    topic: "clinics",
    body: `![A man on a phone call, writing notes with a pencil at a bright desk.](/images/blog/reference-checks-eye-care.jpg)

When a candidate has done well in 2 interviews, it is tempting to skip the reference check. It only takes 15 minutes, and it is often the most honest part of the process. Here is how to do it well.

## Ask the candidate first

Always get the candidate's permission before you contact anyone, and ask whom they would like you to call. Ask for at least 2 references, ideally a recent manager and a colleague. If the person is still at their current job and does not want to alert their employer yet, wait until you are ready to offer, and make the offer conditional on the references.

## What to ask

Start with the basics: how do you know the person, for how long and in what role? Then ask things that give you a picture of how they work:

- What were they best at?
- How did they handle a busy day or a difficult patient?
- How did they respond to feedback?
- Was their attendance reliable?
- Would you hire them again?

The last question is the most useful. A pause before the answer, or a very careful reply, tells you something. Listen for specifics. "She was wonderful" is warm, but "she took over the contact lens teaching and the patients asked for her" is evidence.

> "She was wonderful" is warm, but "she took over the contact lens teaching and the patients asked for her" is evidence.

## For regulated roles

If the role is an optician or optometrist, also confirm the person's registration with the provincial regulator. Regulators keep a public register where you can check the name, status and whether any conditions apply. Do it yourself, and note the date you checked. It is a separate step from the reference call, and it protects the clinic and the patients.

## What to do with the answers

Compare what you hear with what you saw at the interview. One lukewarm reference is worth a follow up question, not an automatic no. A pattern across 2 or 3 people deserves attention. Keep short notes and store them securely, only as long as you need them. People's personal information should be handled with care.

## Be fair

Ask the same questions about every candidate you take to this stage, and stick to what relates to the job. Do not ask about age, family plans, religion or anything else covered by human rights rules. Our [job ad checklist](/blog/eye-care-job-ad-checklist) covers the same wording rules for ads.

[See how posting works](/clinics)`,
  },
  {
    slug: "onboarding-first-30-days",
    title: "Onboarding a new optician or assistant: the first 30 days",
    description: "A simple plan for a new hire's first month in an eye care clinic: before day one, the first week and how to check in at 30 days.",
    date: "2027-06-01",
    topic: "clinics",
    body: `![A smiling new employee shakes hands with a colleague as she arrives at the office.](/images/blog/onboarding-first-30-days.jpg)

The first month decides a lot. A new person who feels welcome, knows what to do and is making progress by the end of week 4 is much more likely to stay. You do not need a big programme. You need a simple plan that you actually follow.

## Before day one

Confirm the start date, time, where to park and what to wear. If the role is regulated, check the person's registration with the provincial regulator and note it on file. Set up any logins, tell the team who is joining and assign someone to look after them, a buddy who is not the manager. Have a short plan for the first week written down.

> You do not need a big programme. You need a simple plan that you actually follow.

## The first week

Spend the first morning on the basics: a tour, introductions, the schedule and where things are kept. Explain how a patient moves through the clinic, from booking to exam room to dispensary. Let the new person shadow a colleague for most of the first days, and give them one small task they can finish, so they feel useful on day one. End each day with 5 minutes: what went well, what was confusing.

## Weeks 2 to 3

Move from watching to doing, with support. Add one or two new skills each week and write down what they have been signed off on: pre-test equipment, frame adjustments, booking, insurance steps. Keep the checklists short. Introduce them to the rest of the team, including anyone who works different days.

## Week 4 and the 30 day conversation

Sit down for 20 minutes. Ask what they enjoy, what is hard and what they need. Say what you have noticed, both good and not yet there, and agree the next 30 days. This is also the moment to correct the gap if the job is different from what the ad described, and to ask what else they would tell the next new hire. Our post on [why people leave](/blog/why-people-leave-jobs) explains why this conversation matters.

## Keep it light

A one page checklist, a buddy and 3 short check ins will do more than a long manual. If you are hiring from outside the industry, a clear plan also supports the approach we describe in [hiring for attitude and training for skills](/blog/hire-for-attitude-train-for-skills).

[See how posting works](/clinics)`,
  },
  {
    slug: "hire-for-attitude-train-for-skills",
    title: "Hire for attitude, train for skills: hiring from outside eye care",
    description: "Many good eye care staff arrive from retail, hospitality and other health jobs. Here is when hiring for attitude works, and how to train well.",
    date: "2027-02-23",
    topic: "clinics",
    body: `![4 colleagues around a meeting table, 2 of them sharing a high five.](/images/blog/hire-for-attitude-train-for-skills.jpg)

A clinic can teach someone to run a pre-test. It is much harder to teach someone to be patient with a nervous patient, to turn up on time or to care about getting a fit right. That is the thinking behind hiring for attitude and training for skills. It does not suit every role, but it suits more of them than many clinics assume.

## Where it works well

Reception and patient care, optometric assistant and technician roles, optical sales support and many lab tasks can all be learned on the job. Retail, hospitality, health care and customer service experience carry over well: people who have managed a busy shift, calmed an upset customer or kept records straight already have much of what you need. Our post on [how people fall into optics](/blog/how-people-fall-into-optics) describes how many of your current team probably started.

> A clinic can teach someone to run a pre-test. It is much harder to teach someone to be patient with a nervous patient.

## Where it does not

Optometrists and opticians must be registered with the provincial regulator before they use the title and practise, so you cannot train around that. Hire for attitude within the limits of what the role legally requires, and check registration before the first day.

## What to look for

Reliability, warmth, curiosity and the ability to take feedback matter most. Ask questions that show how someone behaves: how they handled a difficult customer, what they did when they made a mistake, what they have learned in the last year. Our guide to [STAR questions](/blog/star-interview-method) explains the format candidates may use in reply. Notice how they treat the person at the front desk.

## How to train well

A plan matters more than good intentions. Write down the first 3 months: what the person will learn each week, who teaches them, and how you will know they have it. Pair them with a patient colleague, give them short checklists for repeated tasks and review progress every couple of weeks. Make clear what you expect from them, and what they can expect from you.

## Be honest in the ad

Say you will train, and say who and how. Many strong candidates, including people moving from other careers, read "no experience necessary" as a sign the clinic has not thought about it. A clear training promise tells them you have. The [job ad checklist](/blog/eye-care-job-ad-checklist) and our post on [writing an assistant ad](/blog/optometric-assistant-job-ad) show how.

[See how posting works](/clinics)`,
  },
  {
    slug: "why-people-leave-jobs",
    title: "Why people leave eye care jobs, and what clinics can do about it",
    description: "Staff turnover costs clinics time and patients' trust. These are the common reasons people leave and practical ways to keep good people.",
    date: "2027-05-18",
    topic: "clinics",
    body: `![A young man sits by a window, looking out, deep in thought.](/images/blog/why-people-leave-jobs.jpg)

Every clinic loses people. Some of it is unavoidable: people move, study or change direction. A lot of it is not. When a good optician or assistant leaves after a few months, there is usually a reason that could have been spotted earlier. Here are the ones clinics most often hear.

## The job was not what the ad said

If the ad promised one thing and the first month delivered another, trust goes quickly. That might be hours, duties, pay, or how much training was offered. The fix starts before hiring: write the ad as the job really is, and say it again at the interview. Our [job ad checklist](/blog/eye-care-job-ad-checklist) lists what to include.

## Unclear expectations and little feedback

People stay where they know what good looks like and hear how they are doing. A new hire who is left to guess, or who only hears when something goes wrong, will start looking. A weekly 10 minute check in for the first 2 months costs very little.

> When a good optician or assistant leaves after a few months, there is usually a reason that could have been spotted earlier.

## Hours and scheduling

Last minute changes, long stretches without a day off, and unpredictable evenings wear people down. Where you can, publish the schedule early, share the awkward shifts fairly and say yes to reasonable swaps.

## Pay that falls behind

People compare. If someone learns that a similar role pays more down the road, they may not say anything. They will just apply. Review pay at set times and tell people when it will happen.

## No sense of progress

Even small clinics can offer a path: more tests, a lead role, help with a course, a chance to train others. A clear answer to "where can this lead?" keeps people who want to grow.

## Not feeling heard

Staff often see problems first: a booking system that slows the day, a piece of equipment that needs attention. A clinic that listens, and acts on some of it, keeps the people who notice things.

## Ask before they go

Short "stay conversations" help: what do you enjoy, what would you change, what would make you leave? Then, when someone does leave, ask for an honest exit conversation and write down what you hear. Patterns show up quickly.

[See how posting works](/clinics)`,
  },
  {
    slug: "attract-right-candidates",
    title: "How to attract the right candidates to your clinic",
    description: "Good candidates choose clinics as much as clinics choose them. Here is what makes the right people apply, and what makes them look elsewhere.",
    date: "2027-03-11",
    topic: "clinics",
    body: `![A long wall display of eyeglass frames in an optical store.](/images/blog/attract-right-candidates.jpg)

Most clinics hire in a hurry, when someone leaves or the schedule is stretched. That is when the ad is written fastest and the right candidate is easiest to miss. A small amount of care at the start brings better applicants and fewer weeks with an empty chair.

## Say what the job really is

Applicants decide quickly. An ad that describes the week, the tests the person will do, the team and the hours gets read. One that says "fast paced, friendly team" gets scrolled past. Our post on [writing an optometric assistant ad](/blog/optometric-assistant-job-ad) has a before and after, and the [job ad checklist](/blog/eye-care-job-ad-checklist) lists what every post should include, including the pay range.

## Show the pay and the hours

Candidates trust a clinic that is open about what the job pays, and in several provinces you have to be. Put the range in, along with the hours, any evenings or Saturdays, and when benefits start. Do it even if it feels uncomfortable. The people it puts off are the ones who would have left later.

> The people it puts off are the ones who would have left later.

## Make it easy to apply

If it takes 20 minutes to apply, the best people will not finish. Keep the form short, accept a resume and a short cover letter, and say what happens next and when. Reply to everyone, including the people you will not interview, and do it quickly. A candidate who hears back in 2 days feels very different from one who hears nothing.

## Talk about training and the team

Many good candidates are not looking for a perfect match on paper. They want to know who will teach them, what the first 3 months look like and whether the team is steady. If you have people who have stayed for years, say so.

## Use the people you already have

Staff know others in the industry. A simple referral thank you, and a short note about the job that your team can share, often brings more of the right people than any ad.

## Post where eye care people look

A general job site brings volume. A board built for eye care brings people who already work, or want to work, in it. You can post on Kestrel, and our ad builder will turn a few lines into a draft that you edit.

[See how posting works](/clinics)`,
  },
  {
    slug: "stand-out-in-interview",
    title: "How to stand out in an interview for an eye care job",
    description: "Clinics see many good candidates. These are the small things that make one memorable: preparation, curiosity, care for patients and a clear follow up.",
    date: "2027-04-06",
    topic: "applying",
    body: `![A woman reaches across a table to shake hands with a candidate, with a colleague beside her.](/images/blog/stand-out-in-interview.jpg)

When a clinic interviews 4 or 5 people for one job, most of them are qualified. The person who gets the offer is often the one who made the clinic feel sure about them. You do not need to be flashy to do that. Here are the things that help.

## Know the clinic

Read the clinic's website before you arrive. Know what services it offers, whether it is independent or part of a group, and a little about the team. Mention something you noticed: the contact lens work they do, a myopia management programme, a focus on children's eye care. It shows that you chose them, and you did not send the same application everywhere.

> It shows that you chose them, and you did not send the same application everywhere.

## Show how you treat people

In eye care, patients notice how they are spoken to. Be warm and clear with the person at reception as well as with the interviewer, because they may be asked what they thought. Give examples of real situations: a nervous patient, a child who would not sit still, a patient who was not happy with their glasses. Our guide to [STAR questions](/blog/star-interview-method) shows how to turn them into short stories.

## Be specific about what you can do

Generic answers blur together. "I enjoy working with people" tells the interviewer very little. "I have fitted progressive lenses for 3 years and I like explaining to first time wearers how to adapt" tells them what you do and what you care about. If you are new to the field, say which tests or tasks you have learned, or are keen to learn.

## Ask questions that show you are thinking

Ask what a good first 3 months would look like, who you would learn from and what the clinic finds hardest about the role. More ideas are in our list of [questions for an optician interview](/blog/optician-interview-questions). Asking about pay, hours and training is normal, and it tells them you take the job seriously.

## The small things

Arrive 10 minutes early, dress as you would for work in a clinical setting, bring a copy of your resume, and switch your phone off. Afterwards, send a short thank you the same day. Clinics remember the person who followed up well.

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "phone-screening-tips",
    title: "Phone screenings: how to do well in the first call",
    description: "A short phone screen often decides whether you get an interview. Here is how to prepare, what you will be asked and how to follow up.",
    date: "2027-03-23",
    topic: "applying",
    body: `![A bearded man in glasses on a phone call, writing notes in a notebook at a table.](/images/blog/phone-screening-tips.jpg)

The phone screen is the first conversation with a clinic, and it is usually short, around 15 to 20 minutes. It is mainly to check the basics: whether you are registered if the role needs it, whether the hours work, whether the pay is in range and whether you come across as someone patients and colleagues would like. Here is how to do well.

## Before the call

Find a quiet place and use headphones if the signal is poor. Have your resume and the job ad in front of you, with the pay range and the hours circled. Write down a 30 second introduction: who you are, what you do now and why this role. Keep a short list of your own questions as well. If the call comes when you are at work, it is fine to ask to book a time instead.

## What you will probably be asked

Why are you interested in this job, and this clinic? Tell me about your current role. Are you registered, and in which province? What hours can you work, including evenings and Saturdays? When could you start? What are you looking for in pay? Having your answers ready means you sound calm. If you are asked for a pay number, you can give a range based on the ad and what the work involves. Our guide to [job ads](/blog/eye-care-job-ad-checklist) explains why many ads now show the pay.

## During the call

Smile as you talk, because it changes your voice. Answer the question you were asked, in about 30 seconds, and pause when you need to think instead of filling the silence. If you do not understand, ask them to repeat it. Take notes on names and next steps. Ask 2 or 3 of your own questions, such as who you would work with and what the next step is.

> Smile as you talk, because it changes your voice.

## After the call

Send a short thank you email the same day. Say you enjoyed the conversation, mention one thing you learned and confirm your availability. If you are asked to an interview, our posts on [STAR questions](/blog/star-interview-method) and [interview questions for opticians](/blog/optician-interview-questions) will help you prepare.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "star-interview-method",
    title: "Star questions: how to answer interview questions with a story",
    description: "The STAR method turns a vague answer into a clear one. Here is how it works, with examples from an eye care clinic.",
    date: "2026-12-04",
    topic: "applying",
    body: `![A job interview across a desk, the candidate in a shirt and tie explaining something with his hands.](/images/blog/star-interview-method.jpg)

Interviewers like to ask "tell me about a time when..." questions. They are not trying to catch you out. They want evidence of how you behave, and a good story gives it. The STAR method is a simple way to build one.

## What STAR stands for

Situation: set the scene in a sentence or two. Task: say what you needed to do. Action: describe what you did, using "I". Result: say what happened, and what you learned. Keep the whole thing to about 2 minutes. Most people spend too long on the situation and too little on the result.

| Letter | Stands for | What to say |
| --- | --- | --- |
| S | Situation | Set the scene in a sentence or two |
| T | Task | What you needed to do |
| A | Action | What you did, using "I" |
| R | Result | What happened, and what you learned |

## An example from the dispensary

"A patient came back 3 days after picking up progressive lenses and said she could not use them. She was upset, and the clinic was busy. My task was to understand what was wrong without making her feel brushed off. I sat her down, checked how the glasses sat on her face and asked how she used them each day. The frame had slipped, so the lenses were not where her eyes were. I adjusted the fit, showed her where to look, and booked a short follow up. She stayed with the clinic, and I now check the fit before every progressive handover."

## An example from the exam room

"One morning 2 colleagues were off sick and the schedule was full. I needed to keep the optometrist on time. I suggested that I take the pre-testing for the first hour and moved the paperwork to the afternoon. We finished within 10 minutes of schedule, and the optometrist asked me to write down the order I used."

## Build your own set

Choose 4 or 5 stories before the interview. Aim for a different skill in each: a difficult patient, a busy day, learning something new, a mistake and how you fixed it, and working with a colleague you found hard. You can then bend each story to fit the question. Practise saying them out loud.

> Real, small stories land better than dramatic ones.

## Things to avoid

Do not blame colleagues, and do not make up a result. Real, small stories land better than dramatic ones, and a mistake you fixed is a good story. For the questions you should ask them back, see our guide to [interview questions for opticians](/blog/optician-interview-questions).

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "optical-lab-technician",
    title: "What an optical lab technician does, and how to get started",
    description: "Optical lab technicians turn prescriptions into finished glasses. Here is what the work involves, where it happens and how people start in it.",
    date: "2027-05-04",
    topic: "careers",
    body: `![A technician in a white coat working at a lens edging machine, with a lens measuring instrument beside it.](/images/blog/optical-lab-technician.jpg)

When a patient picks out frames and an optician takes the measurements, someone still has to turn the prescription into a finished pair of glasses. That person is the optical lab technician. It is hands-on work for people who like precision, machines and seeing a job through from start to finish.

## The work

Details differ between labs, but the steps are familiar. Lenses start as blanks or semi-finished lenses and are shaped to the prescription. They are then cut to fit the chosen frame, a step called edging. Coatings or tints may be added, the lenses are fitted into the frame, and the finished glasses are checked with a lensometer to confirm they match the prescription before they go out. Technicians also repair frames, replace lenses and adjust how a pair sits, which is a big part of the job in a clinic.

## Where it happens

Some clinics and optical stores have a small lab on site, so edging and repairs happen the same day. Others send work to a central or wholesale lab, which handles larger volumes and the heavier lens work. Lab technicians work in both, and some move between them. Smaller clinics often ask an optician to do the lab work as well.

## How people start

Many learn on the job, starting with simple tasks such as finishing and assembly and moving on to edging and quality checks. Some opticianry programmes include lab work, and being comfortable with fine, careful work is worth more than a particular certificate. Ask the lab or clinic what training they give and who you would learn from.

> Being comfortable with fine, careful work is worth more than a particular certificate.

## What makes a good technician

Accuracy comes first, because a lens cut a fraction of a millimetre off or set at the wrong angle will not give the patient the vision the prescription promised. Patience helps, as does being comfortable with machines that grind, cut and polish. The work involves standing for long stretches, handling lenses and chemicals carefully, and wearing eye and ear protection in the lab. In a clinic lab you will also talk to opticians and sometimes to patients, so being able to explain why a pair needs another day is a useful skill.

## Questions to ask before you accept

Ask which machines you would work on and whether you would be trained on each one. Ask how much of the work is edging, how much is repairs and how much is quality checking. Ask whether the lab is on site or central, how many people work in it, and who covers when someone is away. And, as with any job, ask for the pay range and how it is reviewed.

## Where it can lead

People move from the bench into lead technician or lab manager roles, into dispensing as opticians, or into the supplier side as field service technicians who install and repair lab equipment. Our guide to [field based eye care jobs](/blog/field-based-eye-care-jobs) describes those roles.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "eye-care-moving-to-canada",
    title: "Moving to Canada from another country? Working in eye care",
    description: "What to know if you trained or worked in eye care abroad: which roles need registration, where to start and how to work while you sort it out.",
    date: "2026-12-29",
    topic: "careers",
    body: `![The Toronto skyline and the CN Tower across the water, with a plane flying overhead.](/images/blog/eye-care-moving-to-canada.jpg)

If you trained or worked in eye care in another country, your skills are in demand here. The way in depends on the role, and the first step is almost always the same: ask the regulator. This post is a general guide, not legal or immigration advice, and rules change, so check each regulator's own website.

## Regulated roles: start with the regulator

Optometrists and opticians are regulated professions in Canada, and each province has its own regulator. You need to be registered in the province where you will work before you can use the title or practise. Because the rules and the process differ between provinces, contact the regulator for the province you plan to live in first, and ask what they require from someone trained outside Canada. As we understand it, the route for internationally trained professionals usually involves having your education assessed and passing national or provincial exams. For opticians, a national group of regulators (NACOR) is involved in assessing prior learning. For optometrists, national assessment and the national optometry exam are part of the process. Check the details with the regulator, because they update them.

Useful questions to ask:

- What documents do you need, and do they need to be translated or sent directly from the school?
- What exams are required, and how often are they held?
- How long does the process usually take, and what does it cost?
- Can you work in a related role while it is under way?

> You do not need to apologise for training abroad.

## Roles that do not need registration

Many clinic jobs are not regulated in the same way, including optometric assistant, reception and patient care, clinic management support and many lab and supplier roles. These can be a good way to work in a Canadian clinic, learn the systems and meet the team while you complete registration for a regulated role. Our guide to [optometric assistant jobs](/blog/optometric-assistant-jobs-canada) explains what the work involves.

## Applying

You do not need to apologise for training abroad. Describe your skills, your registration status and the languages you work in. In Ontario, employers cannot ask for "Canadian experience" in a job posting, and many clinics never wanted it. A short [cover letter](/blog/cover-letter-optical-job) that says where you are in the registration process helps a clinic understand when you could start.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "independent-or-corporate-eye-care",
    title: "Independent practice or corporate group: what is different for staff",
    description: "How working in an independent eye care practice compares with a corporate group, and the questions that help you decide which one suits you.",
    date: "2026-12-22",
    topic: "careers",
    body: `![A row of brick shop fronts on a small town main street under a blue sky.](/images/blog/independent-or-corporate-eye-care.jpg)

Eye care in Canada is a mix of independent practices, owned by an optometrist or optician, and larger groups that run many locations under one name. Both hire all the time, and neither is better. They feel different to work in, and what suits you depends on what you want from the next few years.

Practices vary a lot inside each group, so treat what follows as tendencies, not rules.

## What tends to be different in an independent practice

Decisions are usually made close by, often by the person who owns the clinic. That can mean more say over the frame collection, the suppliers and how the day runs, and a team that knows each other well. Teams are often smaller, so you may do a wider range of tasks: pre-testing one hour, dispensing the next, ordering stock after that. Pay, benefits and training are set by the owner, so they vary more from one clinic to the next, and it is worth asking about them directly.

## What tends to be different in a corporate group

Systems and training are more likely to be set out in writing: how new staff are onboarded, how patients are booked, how the dispensary is run. There may be defined steps to move up, openings at other locations, and a larger team to learn from. In return you may have less say over products and suppliers, and targets or policies that come from outside the clinic.

| | Independent practice | Corporate group |
| --- | --- | --- |
| Who decides | Usually the owner, close by | Often set centrally, with local managers |
| Range of tasks | Often wider, in a smaller team | More often defined roles |
| Training | Set by the owner, so it varies | More likely to be written down |
| Moving up | Fewer set steps | Defined steps, and other locations |
| Say over products | More | Less |

These are tendencies. Ask about the clinic in front of you.

> Both hire all the time, and neither is better.

## How to find out which one you are looking at

Ask the same questions in both. Who makes decisions about the frame collection and the schedule? What does training look like in the first 3 months? What does a typical week look like, and who covers when someone is away? How long has the team been together? Our guide to [questions to ask in an optician interview](/blog/optician-interview-questions) has more.

Kestrel lists independent and corporate practices side by side, and you can filter your search by practice type.

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "start-a-career-in-optics",
    title: "Thinking of starting a career in optics? Where to begin",
    description: "A practical first step guide for anyone curious about working in eye care in Canada: the roles, the entry points and the questions worth asking early.",
    date: "2026-12-18",
    topic: "careers",
    body: `![A young woman tries on black framed glasses in front of a display of frames.](/images/blog/start-a-career-in-optics.jpg)

Eye care has a clear ladder in some places and a lot of side doors in others. If you are wondering whether it is for you, you do not need to decide everything today. Here is a sensible way to start.

## Find out what the jobs are

Start by learning what each role does. Our guide to [the roles in eye care](/blog/working-in-eye-care) covers optometrists, opticians, assistants, managers, lab technicians and supplier roles. Read a few job ads, too. The better ones describe the week in plain terms, and they show the pay.

## Try an entry role

The quickest way to find out if you like it is to work in it. Optometric assistant, reception and patient care, and optical retail jobs are common ways in, and many clinics will train a keen, reliable person. Ask which tests you would be trained to do, who trains you and whether there is help with courses. Our post on [optometric assistant jobs](/blog/optometric-assistant-jobs-canada) lists useful questions.

> The quickest way to find out if you like it is to work in it.

## Choose a direction

After a few months you will probably have a sense of what draws you. A few common directions:

- Becoming an optician, which is a regulated profession. You study, pass the exams and register with your province's regulator. Programmes and rules differ between provinces, so check with the regulator or a college.
- Becoming an optometrist, which means a doctor of optometry degree. Canada has two schools of optometry, one in Waterloo and one in Montréal, and entry is competitive.
- Moving into clinic management, where reliability and a head for people and systems matter most.
- Joining a supplier or lab, where your clinic knowledge is a real advantage.

None of these is a wrong turn. Many people try one and move to another.

## Give yourself a first year

A reasonable aim is to spend your first year learning the work, the patients and the team, then decide what to study or aim for next. Prepare for interviews with our questions for [optician interviews](/blog/optician-interview-questions), and send a short, honest [cover letter](/blog/cover-letter-optical-job).

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "optometric-assistant-job-ad",
    title: "How to write an optometric assistant job ad that works",
    description: "Most assistant ads say 'friendly, fast paced team player'. Here is how to write one that tells candidates what the job is and gets better applicants.",
    date: "2026-12-11",
    topic: "clinics",
    body: `![A red Now Hiring sign and an Open sign in the window of a wooden shop door.](/images/blog/optometric-assistant-job-ad.jpg)

Most optometric assistant ads say the same things: friendly, fast paced, a team player. They tell a candidate almost nothing, and they attract people who apply to 20 places a day. A better ad has fewer adjectives and more facts, and it is easier to write than it sounds.

## Start with the week, not the person

Say what the person will actually do. Which pre-tests will they run, and which will the optometrist keep? Is there contact lens teaching? How much of the day is at the front desk? How many optometrists work in the clinic, and which days does this role cover? A candidate who reads "pre-testing with our imaging equipment, 4 days a week alongside 2 optometrists" can picture the job. A candidate who reads "assist in a busy eye care environment" cannot.

## Put the pay and the hours where people look

In several provinces the pay has to be in the ad. On Kestrel every post also needs a yes or no on whether the vacancy is real, and a yes or no on whether you use AI to screen applicants. Beyond the rules, candidates trust an ad that gives the hours, any evenings or Saturdays, and the pay up front. Our [checklist for job ads](/blog/eye-care-job-ad-checklist) goes through each requirement.

> A better ad has fewer adjectives and more facts.

## Say how you will train

Many good assistants arrive with no eye care background, so the promise of training matters more than a long list of requirements. Who will train them, for how long, and on which equipment? If you do not ask for a certificate, say so. If you do, say which ones you accept.

## A before and after

Here is the difference on a made up clinic. The first version could be anyone: "Busy optometry clinic seeks friendly, hard working assistant to join our dynamic team. Must be a team player."

The second tells you something: "A 3 optometrist clinic in a mid sized Ontario city needs an optometric assistant, Tuesday to Saturday, with one late evening. You will run pre-testing, prepare exam rooms and teach contact lens handling, with paid training on our imaging equipment in your first month. The pay range and the benefits, and when they start, are listed below."

Keep the wording about the work and the skills, not the person. Words like "young" or "energetic" can point to age, and "Canadian experience" is not allowed in a posting in Ontario.

## Ready to post?

Kestrel's ad builder turns a few lines about the role into a draft. You edit every word, and a person reads every post before it goes live.

[See how posting works](/clinics)`,
  },
  {
    slug: "how-people-fall-into-optics",
    title: "How most people fall into optics as a career",
    description: "Few people plan a career in eye care. Here are the common ways people start, what they find when they arrive and why many of them stay.",
    date: "2026-11-13",
    topic: "careers",
    body: `![A smiling young woman with a shoulder bag at the front desk of a bright reception, talking to the person behind it.](/images/blog/how-people-fall-into-optics.jpg)

Ask a group of opticians, assistants and clinic managers how they got started, and the answer is rarely "I always wanted to work in eye care." It is more often "I needed a job and a friend knew a clinic," or "I was at the front desk and got curious." Eye care is a career many people fall into, and then find they like.

## The usual doors

A common start is the front desk or a part time job in an optical store, often while studying or between other plans. Some people grow up around a clinic because a parent or relative owns one. Others arrive from retail, hospitality or another part of health care, looking for work that has more purpose than the one they left. A few start as students taking a summer job and never leave.

## What they find

The work has a rhythm that suits some people very well. You meet patients, many of them regulars, you learn how the instruments work, and you can see the result of a good fitting when someone walks out seeing clearly or loving their frames. The teams are often small, so you get to know colleagues and learn from them directly. The learning does not stop: new lens designs, new equipment, new ways of managing myopia and dry eye.

> Eye care is a career many people fall into, and then find they like.

## Why it matters to the person hiring

If you hire for an entry role, you are often hiring someone who will learn the rest on the job. That means attitude, reliability and how someone treats patients are worth as much as a resume.

## If you are thinking about it

You do not need a plan to start. A clear, warm [cover letter](/blog/cover-letter-optical-job) that says why you want to try eye care is a good first step, and many clinics will train the right person. Look at the entry roles, ask what training is offered, and see how it feels after a few months. If you like it, there are routes into regulated roles such as optician, and into management and supplier roles.

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "optician-interview-questions",
    title: "Questions to ask in an optician job interview",
    description: "Practical questions for opticians to ask before accepting a job: the patients, the lab, the hours, the pay, the training and the team.",
    date: "2026-11-27",
    topic: "applying",
    body: `![A woman holding a printed resume talks to a candidate on a video call.](/images/blog/optician-interview-questions.jpg)

An interview works both ways. The clinic is deciding whether you are right for the job, and you are deciding whether you want to spend your days there. A few good questions tell you more than the job ad ever will.

## About the clinic and the day

Start with the basics. Is it an independent clinic or part of a group? Neither is better, but they feel different, and the answer affects who makes decisions, how much say you have over frames and suppliers, and how you can move up. Ask who the patients are: families, older patients, children, lots of contact lens wearers, a busy specialty practice. You will do your best work if the mix suits you. Ask who chooses the frame collection and how much say the opticians have, and how many opticians and optometrists work there, because that tells you how busy you will be and who you can learn from.

Then ask what a normal week looks like, including evenings, Saturdays and holiday cover. Ask how patients move from the exam room to the dispensary, since a clinic that has thought about this usually runs more smoothly. If lab work is done on site, ask who does the edging and repairs and whether you would be trained. It is fair to ask about the equipment too, and whether you will get training on anything that is new to you.

## About pay and growth

- What is the pay range? In several provinces a job ad must show it, so it should not come as a surprise.
- If there is commission or a bonus, how exactly is it worked out, and what does a typical month look like?
- Which benefits are included, and when do they start?
- Is there help with continuing education and registration fees? Many provinces expect opticians to keep learning, and the cost adds up.
- Who would I learn from, and where could this job lead in 2 or 3 years?

> A few good questions tell you more than the job ad ever will.

## About the team, and what to watch for

Ask who you would report to and what they are like to work for. Ask why the position is open: a new role, a retirement and a replacement for someone who left are very different stories. Ask how long the team has been together.

A few things are worth a second look. No pay range anywhere. An ad that says "fast paced" without saying what that means. A role that has been open for months. Answers that change when you ask the same question twice.

## Be ready for their questions too

Have 3 short stories ready: a time you helped a difficult fit, a time you worked well with an optometrist, and a time you learned something new. A clear, warm [cover letter](/blog/cover-letter-optical-job) gives you a good start before you sit down.

[Browse eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "working-in-eye-care",
    title: "Working in the eye care industry: the roles and who does what",
    description: "A plain guide to the jobs inside an eye care clinic and around it, from optometrists and opticians to managers, lab technicians and supplier teams.",
    date: "2026-11-20",
    topic: "careers",
    body: `![An optometrist adjusts a trial frame on a smiling patient while a colleague looks on, in an exam room full of equipment.](/images/blog/working-in-eye-care.jpg)

If you have only ever been on the patient side of an eye exam, the clinic can look like a small number of jobs. There are more than most people expect, and many of them need no university degree. Here is who does what.

## The clinical side

Optometrists examine eyes, test vision, diagnose and manage many eye conditions and prescribe glasses and contact lenses. They are regulated health professionals, so they must be registered in the province where they practise. Around them, optometric assistants and technicians do the first tests before the exam, prepare the room and keep the day moving. Some assistants and technicians work in specialist clinics alongside ophthalmologists, who are medical doctors and surgeons for the eye. Our guide to [optometric assistant jobs](/blog/optometric-assistant-jobs-canada) describes that work in more detail.

## The optical side

Opticians fit and adjust glasses and, depending on the province, contact lenses. They help patients choose frames and lenses that suit their prescription and their daily life. Opticians are also regulated by the province, and the rules differ from one province to the next. Behind the dispensary is the lab, where lenses are cut to fit the frame and finished. In some clinics that happens on site, and in others it goes to a central lab.

## Running the clinic

Reception and patient care teams book appointments, greet patients, handle insurance and explain what to expect. Practice and clinic managers look after staff, schedules, ordering, finances and the standards the clinic sets for itself. In a small independent practice one person may cover several of these jobs. In a larger group they are usually separate.

> People move between these roles more than you might think.

## Beyond the clinic

Lens labs, frame companies, contact lens makers, equipment suppliers and software companies all hire people who know clinics. Roles include sales and territory representatives, trainers, equipment technicians and account managers. Our guide to [field based eye care jobs](/blog/field-based-eye-care-jobs) covers them.

| Role | What they do | Provincial registration |
| --- | --- | --- |
| Optometrist | Examines eyes, diagnoses and prescribes | Required |
| Optician | Fits glasses and, in some provinces, contact lenses | Required |
| Optometric assistant or technician | Runs the first tests and keeps the day moving | Not usually |
| Reception and patient care | Books, greets and handles insurance | Not usually |
| Practice or clinic manager | Staff, schedules, ordering and finances | Not usually |
| Supplier roles | Sales, training and equipment service | Not usually |

## Where people go from here

People move between these roles more than you might think. An assistant may study to become an optician. A receptionist may become a clinic manager. An optician may move to the supplier side to train other clinics. If you are starting out, the useful question is not which job to choose forever, but which one lets you learn the most in the next 2 years.

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "optometric-assistant-jobs-canada",
    title: "Optometric assistant jobs in Canada: the work and the pay",
    description: "What an optometric assistant does day to day, how pay varies across Canada, and how to start or move up in an eye care clinic.",
    date: "2026-11-13",
    topic: "careers",
    body: `![An assistant in a white coat runs a pre-test on a patient at an eye testing instrument.](/images/blog/optometric-assistant-jobs-canada.jpg)

An optometric assistant is the person who keeps an eye exam running smoothly. You are the first friendly face a patient meets after reception, and the person who gets them ready for the optometrist. It is one of the most common ways into eye care, and a good fit for someone who likes people, routine and working out how instruments behave.

## What the work involves

The details change from clinic to clinic and from province to province. Most days mix pre-testing, looking after the exam room, helping patients and some work at the front of the clinic.

Pre-testing means the first tests before the exam: taking the patient's history, measuring eye pressure, checking how the eyes work together and taking images of the eye. Which of these you do depends on the equipment in the clinic and on what the optometrist you work with is happy to hand over. Around that, you prepare and put away instruments, keep the schedule moving, explain to patients what is about to happen and, in some clinics, teach a new contact lens wearer how to put their lenses in and take them out. In a smaller clinic the job also covers booking, check in and some billing.

What an assistant may do is set by the optometrist and by the rules in your province. If a job ad is vague, ask which tests you would be trained to do, and who trains you.

## What it pays

Pay for optometric assistants varies by province, by how much experience you bring, by the equipment you are trained on, by your hours and by the size of the practice. We have not put a figure in this post, because wage numbers move and one that was right last year can mislead you in a negotiation. The federal government's [Job Bank](https://www.jobbank.gc.ca/) publishes wage reports by occupation and province, and it is the best place to see the current range for your area.

In several provinces a job ad now has to show the pay, so you should not have to guess. Our [checklist for job ads](/blog/eye-care-job-ad-checklist) explains what clinics must include, and every job on Kestrel shows a pay range.

> Do not be put off if you have no eye care experience yet.

## Getting started, and where it leads

Many clinics are happy to train a keen, reliable person on the job, and some prefer it. Others ask for a course or certificate in optometric assistant work. Ask the clinics you apply to what they prefer, and do not be put off if you have no eye care experience yet: customer service, retail, health care and reception work all count. A short [cover letter](/blog/cover-letter-optical-job) that says why you want to work in eye care often matters as much as a long resume.

From there, some assistants become lead assistants or clinic managers, and many study to become opticians. Others join a supplier as a trainer or account manager, which our guide to [field based eye care jobs](/blog/field-based-eye-care-jobs) describes.

## Questions to ask before you accept

- Which tests would I be trained to do, and who trains me?
- What are the hours, including evenings and Saturdays?
- How many assistants and optometrists work here, and how long have they been here?
- Is there help with courses or certification?
- What is the pay range, and how often is it reviewed?

[See eye care jobs across Canada](/jobs)`,
  },
  {
    slug: "choosing-an-optical-buying-group",
    title: "How to choose an optical buying group",
    description: "What a buying group does for an independent eye care practice, the questions to ask before you join, and a short look at 3 groups in Canada.",
    date: "2026-11-06",
    topic: "clinics",
    body: `![A group of colleagues stacking their hands together in the middle of a circle.](/images/blog/choosing-an-optical-buying-group.jpg)

A buying group lets independent practices buy together. One practice ordering frames and lenses has little weight with a supplier, and a few hundred practices ordering together have more. What you get beyond a discount varies a lot from group to group, and so does what you give up.

Start with what you actually buy. If most of your spend is with 3 or 4 suppliers, check that those suppliers are in the group, and ask for the discount on your real orders, not the price list. Ask whether you can still buy from a supplier outside the group, and whether any rebate depends on how much you buy from the group's preferred names.

Then look at the rest of the package. Some groups offer consolidated billing, so 1 invoice replaces a dozen. Some add practice software, staff training, marketing, patient financing or help with recruiting. Each is worth something only if you would otherwise pay for it or go without it. Add up the ones you would use and compare that with the fee, if there is one.

Ownership matters more than most practices expect. Ask who controls the group: its members, a company, or a larger retail business. Ask what happens to your terms if ownership changes, how long the agreement runs, and how you leave, including any notice period or fee. Then ask 2 or 3 current members, not the ones the group suggests, what they would change.

> Ownership matters more than most practices expect.

It is also worth asking who the group was built for. Some were started by optometrists, some serve opticians and optical shops, and a few run a separate group for each.

## A short look at 3 groups

Each of these describes itself on its own site, and details change, so check them with the group. What follows is what they say about themselves, read on 6th November 2026.

Eye Recommend is a co-operative of independent optometrists. It says members get buying power, consolidated billing, education and business support, and it runs a second group, Eye Care Collective, for optical professionals.

OSI Group (Optometric Services Inc.) says it offers discounts with more than 130 suppliers, private label products, practice software, staff training and recruiting support, and that members choose their own suppliers.

The Optical Group says it was founded in 1988 to support independent eye care professionals, and it lists group purchasing, consolidated billing, digital marketing, education and private labels.

[Post an eye care job on Kestrel](/clinics)`,
  },
  {
    slug: "eye-care-job-ad-checklist",
    title: "What every eye care job ad in Canada should include",
    description: "A plain checklist for clinics: the pay range, vacancy and AI questions, fair wording and the details that help the right person say yes.",
    date: "2026-10-30",
    topic: "clinics",
    updated: "2026-11-12",
    body: `![Hands typing on a laptop at a wooden desk, with notebooks, a phone and framed photos around it.](/images/blog/eye-care-job-ad-checklist.jpg)

A good job ad does 2 things. It helps the right person decide to apply, and it keeps you on the right side of the hiring rules that now apply in several provinces. This is the checklist we use at Kestrel. It is practical guidance, not legal advice, so check which rules apply to your employer.

## 1. Show a real pay range

Candidates trust an ad more when it says what the job pays, and some provinces now expect it. British Columbia has a pay range rule for postings, and Ontario's rules for postings changed on 1st January 2026. Whether a rule applies to you can depend on the size of your business, so it is worth checking. If you hire in Ontario, our page on [Ontario job ad rules for eye care clinics](/resources/ontario-job-ads) sets out who those rules cover and what a covered ad must include.

On Kestrel, every post needs a pay range. It can be up to $50,000 wide a year, unless the top of the range is over $200,000. Put your base pay in the range. If there is commission, a car allowance or a bonus on top, say so in a separate line.

## 2. Say whether it is a real vacancy

Applying takes time, and candidates are tired of jobs that were never going anywhere. Ontario's rules from 1st January 2026 ask employers to say whether the posting is for an existing vacancy. If you are building a pool of people for the future, that is fine. Just say so.

## 3. Say whether you use AI to screen applications

The same Ontario rules ask employers to say if they use artificial intelligence to screen, assess or select candidates. Kestrel asks a plain yes or no on every post. If your practice management software or an email tool sorts applications for you, find out how it works before you answer.

## 4. Leave out "Canadian experience"

Ontario now bans asking for Canadian experience in job postings, and it was never a good filter. It shuts out internationally trained opticians, optometric assistants and managers who may be exactly who you need. Ask for what the job really needs instead: the registration with the provincial college, the skills, the languages and the shifts you cover.

## 5. Describe the actual week

"Fast paced environment" tells a candidate nothing. These things do:

- How many optometrists and dispensers work in the clinic, and which days the role covers.
- The mix of the work: eye exams, dispensing, contact lens fits, frame styling, insurance and billing.
- The systems you use, and how new people are trained.
- What you offer beyond pay, such as benefits, continuing education or a 4 day week.

> "Fast paced environment" tells a candidate nothing.

## 6. Keep the wording fair

Words like "young", "energetic" or "digital native" can point to age. Wording about accent, family plans or religion can break human rights rules, even when it was meant kindly. Describe the work and the skills, not the person. Our review team reads every post on Kestrel for this, and the ad builder is told to avoid it.

## 7. Say what happens next

People want to know when they will hear back. A line such as "We reply to everyone within 2 weeks" is enough. On Kestrel, candidates can see whether you have opened their application and what stage it has reached, so nobody is left guessing.

## Ready to post?

Post your job on Kestrel and our ad builder will help you turn a few lines into a clear draft. You stay in control of every word, and every post is read by a person before it goes live.

[See how posting works](/clinics)`,
  },
  {
    slug: "cover-letter-optical-job",
    title: "How to write a cover letter for an optical or optometry job",
    description: "A short, honest way to write a cover letter for an optician, optometric assistant or optometry role, with what to say in each part.",
    date: "2026-10-30",
    topic: "applying",
    body: `![Hands typing on a laptop on a white marble desk, beside a notebook and a printed page.](/images/blog/cover-letter-optical-job.jpg)

Your resume says what you have done. Your cover letter says who you are. For most eye care jobs a short, honest letter helps more than a perfect one, because the person reading it is usually a busy owner or practice manager who wants to know if you would fit in their team.

Here is a simple way to write one in about 10 minutes.

## Start with the clinic, not with you

One sentence on why you are applying to this clinic in particular. Maybe you like that it is independent, or that it fits contact lenses, or that it is near home and the hours suit you. Anything real works better than "I am writing to apply for the position".

## Say what you would bring

Pick 2 or 3 things that matter for this job, and give each a short example.

- An optician might mention frame styling, progressive fittings or how they handle a frustrated patient.
- An optometric assistant might mention pre-testing, patient flow or experience with your kind of equipment.
- A practice manager might mention scheduling, insurance billing or training new staff.

Skip the long list of skills. One true example is stronger than 5 adjectives.

> One true example is stronger than 5 adjectives.

## Be clear about the practical things

Say if you are registered with the provincial college, and which one. Say which languages you speak with patients, when you could start, and which days or hours you can work. It saves everyone a phone call.

If you trained outside Canada, you do not need to apologise for it or explain it. Clinics can no longer ask for Canadian experience in a job ad in Ontario, and many were never asking for it in the first place. Describe your skills and your registration.

## Keep it short

Between 100 and 200 words is plenty. Use plain words, and write it fresh for each job. Clinics can tell when a letter was sent to 20 places.

## Close warmly

End with something simple, such as "I would be glad to come in for a chat." Then sign off with your name.

## A shape you can borrow

| Part | How long |
| --- | --- |
| Why this clinic | 1 or 2 sentences |
| What you would bring | 2 or 3 short examples |
| When you could start | 1 sentence, with the days you can work |

## On Kestrel

When you apply through Kestrel, you can attach a cover letter to each application, and you can follow what happens next. The clinic can see whether your letter was written for them, and it often makes the difference when 2 candidates look alike on paper.

[Find eye care jobs](/jobs)`,
  },
  {
    slug: "field-based-eye-care-jobs",
    title: "Field based eye care jobs: lens reps, trainers and technicians",
    description: "What sales reps, clinical trainers, field technicians and account managers do in eye care, and how to write or find these roles.",
    date: "2026-10-30",
    topic: "careers",
    body: `![A man in a plaid shirt holding a laptop while he checks plants in a green field.](/images/blog/field-based-eye-care-jobs.jpg)

Not every eye care job is inside a clinic. Lens labs, frame companies, contact lens makers, equipment suppliers and software companies all hire people who spend their week travelling to practices. Kestrel lists these roles alongside clinic jobs, so a clinic hiring an optician and a supplier hiring a territory representative can both be found in one place.

## The common field based roles

**Sales or territory representative.** Visits optical practices and optometry clinics in an area, shows products such as lenses, frames, contact lenses or diagnostic equipment, and looks after the accounts. Territory size and how much of the day is travel vary a lot between companies.

**Trainer or clinical educator.** Teaches clinic teams how to use a product, a lens design or a piece of equipment, in the clinic or online. Trainers are often opticians or optometric assistants who enjoy teaching, and clinical knowledge matters here.

**Field service or equipment technician.** Installs, calibrates and repairs equipment such as lensometers, autorefractors, phoropters, edgers and imaging systems. Often travels between clinics and labs and needs to keep clear records.

**Account or practice development manager.** Works with larger or corporate accounts and helps practices grow, for example by planning a product launch or improving how they use a supplier's program.

## If you are hiring for a field role

A field role needs a few things that a clinic job does not. On Kestrel you can say them in the post:

- **The area covered.** For example Southern Ontario and Ottawa, or British Columbia and Alberta. Candidates need to know where they would be driving.
- **The city the person is based in.** That is what appears in search.
- **The pay.** You still show a base pay range, as with every post. If there is commission, a car allowance or a company vehicle, add that in the extra pay line.
- **The travel.** Describe it in plain words in the ad, such as how many nights away to expect.

## If you are looking for a field role

Questions worth asking before you apply:

- How big is the territory, and how many accounts come with it?
- What part of the pay is base, and what part depends on sales?
- Is a vehicle provided, and who pays for fuel and travel?
- How is a new person trained, and who do they call when they are stuck?
- How much is working from home, and how much is on the road?

Your clinic background is a real advantage. Opticians, optometric assistants and practice managers who move to the supplier side already speak the language of their customers.

> Your clinic background is a real advantage.

## Find or post a field based role

Employers choose **Field based** when they post a job, and candidates can filter the job search to field based roles only.

[See field based jobs](/jobs?arrangement=field)`,
  },
];
