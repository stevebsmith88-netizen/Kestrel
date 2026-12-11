# After launch: everything in one place, more LinkedIn and Reddit, and showcase Reels

Steve, 11th December 2026: "lean in a little bit around the fact that we're effectively an ATS, that's our differentiator", post more often on LinkedIn and Reddit ("not excessively, just more frequent than currently"), and make Reels after launch that show the base layer working. Nothing here is in the calendar yet: once Steve says yes, the dated items go into a calendar batch the same way as `batch-2026-12-11-games-2.mjs`.

## 1. The angle: everything in one place, for both sides

Steve, 11th December 2026, on what he meant by ATS: "track, apply, everything all in one place". So the story is not the software term, it is that the whole hiring process happens in 1 place, for the candidate and the clinic at the same time:

- **Candidate:** find the job, apply, see where the application stands, get the interview details and the answer, all in Kestrel.
- **Clinic:** post the job, read every applicant, shortlist, invite to interview, share notes with the team, hire, and tell everyone else, all in Kestrel.

Both sides look at the same application from their own end, so when the clinic moves it, the candidate sees it. That is the part most people have not had from a job board: the job ad is not where it stops.

**The line:** "Find, apply, track, hire. All in one place." Use it as written, or shorten to "Everything in one place" where space is tight.

**Words to use.** "In one place", "from the job ad to the offer", "you can see where your application stands", "your applicants, not your inbox". Avoid "ATS" and "applicant tracking system" in posts: candidates hear it as the robot that rejects resumes, and the plain words say more. "Applicant tracking" is fine once in a while on LinkedIn for clinic owners, in a sentence that says what it means.

**Words to avoid.** "The only job board with...", or anything about what another site does not do. We have not checked every competitor's employer tools, and some have dashboards. Say what Kestrel does.

**What is true today** (checked in the code on 11th December 2026). Use only these until something else is built:

| Feature | What it does | Where |
| --- | --- | --- |
| Applicants board | Every applicant for a job in 1 list, sorted into To review, Interview, Offer and Closed | `lib/applicant-list.ts` |
| Steps | Viewed, Shortlisted, Interview, Offer, Hired, Not selected. The candidate sees each step in their own tracker and gets an email | `lib/applications.ts`, `lib/clinic-message.ts` |
| Bulk actions | Tick several and Shortlist, or Send a kind no, in 1 go | `lib/bulk-notices.ts` |
| Interview invitation | In person, online or by phone, with date, time, length, address and a Zoom, Teams, Google Meet, Webex or Whereby link. The candidate gets a calendar file and Google and Outlook links, in the job's own time zone | `lib/interview-details.ts`, `lib/meeting-link.ts` |
| Interview reminders | The candidate and the clinic are both reminded in the 24 hours before | `lib/interview-reminder.ts` |
| Team | Up to 5 people a clinic. Can view and edit, or View only with notes; a note is saved with the person's name | `/clinic/team` |
| Several locations | 1 owner, up to 25 locations, each with its own jobs and team | `/clinic/locations` |
| Registration numbers | Optometrists and opticians give their College number; the clinic opens the right College register in 1 tap and copies the number. Kestrel never checks it itself, so say "check it with the College in 1 tap", never "verified" | `components/RegisterCheck.tsx` |
| Who can apply | Only people whose role fits the job can apply, and only optometrists can apply for optometrist jobs | `lib/role-fit.ts` |
| View applicants from the job page | The clinic sees a count and a View applicants button on its own live job | `components/ViewApplicantsButton.tsx` |
| No AI ranking | Kestrel does not use AI to rank or screen applicants. People read people | CLAUDE.md, Matching |

On the candidate side, which is the other half of the story: apply in a few taps with the resume read on Kestrel's own server, a tracker that shows every step, interview details with a calendar link, saved jobs with a reminder before they close, job alerts, and Follow for new jobs at a clinic.

## 2. Make more of what is already planned

These are already written and dated. Each gets 1 line added, so the applicant side shows up before launch without new posts. **Waiting for Steve's yes**; Post 25 and anything already scheduled in Meta would also need editing there.

| Post | Date | Line to add |
| --- | --- | --- |
| Post 21, Questions to ask (Instagram) | 29th December | "When a clinic on Kestrel invites you to interview, the time, the place and a calendar link come in 1 email." |
| L17, What an empty optician chair costs (LinkedIn) | 29th January | "When you post on Kestrel Eye Care Jobs, everything after the ad happens in the same place: every applicant in 1 list, interviews booked from the same page, and the candidate can see where they stand." |
| Post 25, Every job shows its pay (Instagram) | day after launch | "And every applicant hears back." Only if Steve is happy to promise it: a clinic can still leave an application unanswered. A softer version: "And clinics can tell every applicant where they stand in 1 tap." |
| Post 29, Attract the right people | 22nd March | "Only people whose role fits the job can apply, so the list you read is the right list." |
| Post 33, Phone screenings | 17th May | "Shortlist from the applicants board, then invite by phone, video or in person from the same page." |
| Post 38, First 30 days | 26th July | No change. It is about after the hire. |
| Post 39, Reference checks | 9th August | "Keep notes on each applicant where your whole team can see them." |

## 3. LinkedIn and Reddit: a little more often

| Channel | Until launch (as now) | From launch week |
| --- | --- | --- |
| LinkedIn | 1 a week, Friday morning | **2 a week, Tuesday and Friday, 8:00 am Toronto.** Tuesday is for clinics (the applicant side), Friday stays the blog post |
| Reddit | 1 a week, Saturday morning | **1 discussion a week, Saturday**, plus the weekly job brief on Monday once there are 3 or more new live jobs in a week. Reddit communities push back on anything that reads as an advert, so Reddit stays discussion first: no feature posts there, and the disclosure line on every post about jobs or hiring |
| Facebook | Shared from Instagram | No change |

That is about 9 LinkedIn posts a month instead of 4, and 4 or 5 Reddit posts instead of 4, plus the briefs when jobs exist.

### Launch week

**LinkedIn, launch day (Monday 25th January, moves with launch)**

> Kestrel Eye Care Jobs is open.
>
> It is a job board built only for Canadian eye care: optometrists, opticians, optometric assistants and technicians, practice managers and front desk teams. Independent clinics and corporate groups post side by side.
>
> 2 things set it apart. Every job shows its pay. And everything happens in 1 place: candidates find the job, apply and see where their application stands; clinics read every applicant, shortlist, invite to interview with a calendar link, share notes with their team and answer everyone. Find, apply, track, hire. All in one place.
>
> Posting is free during the launch. If you are hiring, set up your clinic at eyecarejobs.ca.
>
> #Optometry #Hiring

**Reddit (r/EyeCareJobsCanada), launch day, flair Discussion.** The pinned welcome post is edited to say posting is open, and a short new post:

> Disclosure: I'm building Kestrel, a job board for Canadian eye care.
>
> Kestrel Eye Care Jobs is open today. Clinics can post, and candidates can apply. Every job shows its pay and says whether the job is open right now.
>
> This community stays a place to talk about working in eye care in Canada. Job briefs will go up on Mondays once there are enough new jobs to make a list worth reading.
>
> What would you want to see here in the first month?

### February drafts

Links carry the tags from `docs/utm-guide.md` (`utm_source=linkedin` or `reddit`, `utm_medium=organic`, `utm_campaign=` the short name in brackets). Check each claim is still true the day it goes out.

**LinkedIn, Tuesday 2nd February (one-place)**

> Most hiring in eye care is spread across an inbox, a spreadsheet and a few phone calls. The candidate applies and then hears nothing until someone rings, or never.
>
> On Kestrel Eye Care Jobs it all happens in 1 place. The candidate applies, and the application lands in 1 list for that job, sorted into To review, Interview, Offer and Closed. When the clinic shortlists, invites to interview or sends a kind no, the candidate sees it on their side straight away.
>
> Find, apply, track, hire. All in one place, with nothing extra to set up.
>
> eyecarejobs.ca
>
> #Optometry #Hiring

**LinkedIn, Friday 5th February (interview-invite).** Friday is normally the blog post; this week's blog post can move to Tuesday 9th if there is one.

> Booking an interview should take 1 message, not 6.
>
> On Kestrel Eye Care Jobs, a clinic moves an applicant to Interview and fills in how it will happen: in person, online or by phone. Add the date, time and address, or paste a Zoom, Teams or Google Meet link.
>
> The candidate gets 1 email with everything in it, a calendar file, and Add to Google or Outlook links, in your province's time zone. You both get a reminder in the 24 hours before.
>
> #Optometry #Hiring

**LinkedIn, Tuesday 9th February (kind-no)**

> The quietest part of hiring is the people you did not choose.
>
> Candidates talk about clinics that never wrote back. In a field this size, they remember.
>
> On Kestrel Eye Care Jobs, a clinic can tick the applicants it is not moving forward with and send each a kind no in 1 step. The candidate sees it in their tracker as well as by email, so the job is closed for them and they can move on.
>
> It costs you 10 seconds. It is how a clinic gets a good name with the people who apply next time.
>
> #Optometry #Hiring

**LinkedIn, Friday 12th February (team)**

> Hiring is rarely 1 person's job. The owner, the lead optician and the practice manager all want a say.
>
> On Kestrel Eye Care Jobs, a clinic can add up to 5 people. Some can view and edit; others can view and leave notes, saved under their name on the applicant. Everyone sees the same list, and nobody forwards a resume.
>
> Groups can run up to 25 locations under 1 owner, each with its own jobs and team.
>
> #PracticeManagement #Hiring

**LinkedIn, Tuesday 16th February (registration)**

> Hiring an optometrist or an optician? You will want to check their registration with the College.
>
> On Kestrel Eye Care Jobs, optometrists and opticians give their College registration number when they apply. On the application, 1 button opens the right College's public register and another copies the number, so the check takes seconds.
>
> Kestrel does not check the number itself. The College's register is the place to confirm it, and now it is 1 tap away.
>
> #Optometry #Opticians

**LinkedIn, Friday 19th February (candidate-side).** Written for candidates, which also shows clinics what their applicants see.

> What happens after you press Apply?
>
> On Kestrel Eye Care Jobs, you see it. Your applications page shows each step: viewed, shortlisted, invited to interview, offer. When a clinic invites you, the time, the place and a calendar link arrive in 1 email.
>
> Save a job and we remind you before it closes. Follow a clinic and you hear about its new jobs. Never more than 1 email a day.
>
> #EyeCare #Optometry

**LinkedIn, Tuesday 23rd February (people-read-people)**

> A fair question to ask any job board: is software deciding who gets seen?
>
> On Kestrel Eye Care Jobs, no. We do not use AI to rank or screen applicants. A clinic sees every application for its job and decides.
>
> What we do instead is simple rules: only people whose role fits the job can apply, and only optometrists can apply for optometrist jobs. So the list is the right list, and a person reads it.
>
> Every job also says whether the clinic itself uses AI to screen. Ontario asks for it, and we ask it of every post in every province.
>
> #Optometry #Hiring

**LinkedIn, Friday 26th February (first-month)**. Needs Steve's real numbers, filled in on the day. Leave out any number that is too small to be worth saying.

> 1 month of Kestrel Eye Care Jobs.
>
> [Steve: number] clinics have posted, from [Steve: provinces]. [Steve: a real moment, for example the first hire, or a note a clinic sent, with their written yes to share it.]
>
> What we are working on next: [Steve: 1 thing].
>
> Thank you to every clinic and candidate who gave it a try in the first month.

**Reddit, Saturday 6th February (Discussion).** Disclosure line on top, then:

> What is the longest you have waited to hear back after applying for a job in eye care, and did you ever hear back at all?
>
> Asking because "applied, then silence" came up again and again when we asked people about job hunting. Clinics, if you are reading: what makes it hard to reply to everyone?

**Reddit, Saturday 13th February (Discussion)**

> Clinic owners and managers: how do you keep track of applicants today?
>
> Inbox, a spreadsheet, a whiteboard, the corporate system, something else? And what is the part that goes wrong most often?

**Reddit, Saturday 20th February (Discussion)**

> Interviews in eye care: in person first, video first, or a phone call first?
>
> Candidates, which do you prefer? Clinics, which tells you more? Bonus: has anyone done a working interview, and was it paid?

**Reddit, Saturday 27th February (Discussion)**

> What should a "no" from a clinic say?
>
> Short and kind, or with a reason? Would you want to hear "we went with someone with more contact lens experience", or does that make it worse?

### March and April: topics, drafts to follow

LinkedIn, Tuesdays (clinics and the applicant side): the job page's View applicants button and what a clinic sees at a glance; must-haves on a job; several locations, 1 owner; posting for 3 openings in 1 job; why pay on the post brings fewer, better applicants (Job Bank, honest wording); a short "how to post a job in 3 minutes" walk through; interview reminders and fewer no shows (only with real data); the hiring steps in 1 picture.

LinkedIn, Fridays: the blog post of the week, as now, then 1 line on the applicant side where it fits.

Reddit, Saturdays: what you wish job ads said; your first eye care job and how you got it; moving provinces and the registration process; part time and 4 day weeks; what makes a good clinic to work for; how many interviews before an offer; what you would ask a clinic before saying yes; the most useful thing a manager did in your first week.

## 4. Showcase Reels after launch

Short screen Reels that show the base layer working, 1 feature each, 15 to 25 seconds, the phone screen centred on cream with 1 line of large text above it (inside the safe area), the kestrel call at the logo, and the end screen "Now open. Link in bio." Sample data only: the demo site with made up clinics and candidates, never a real person's name or resume. Storyboards first, as always, for Steve's yes before any is built.

| No. | Title | Who it is for | What the screen shows |
| --- | --- | --- | --- |
| 1 | Post a job in 3 minutes | Clinics | Pick the role, the title fills in, pay range with the benchmark line, the 2 yes or no questions, Send for review. A timer in the corner |
| 2 | Your applicants, in 1 place | Clinics | The applicants board: To review, Interview, Offer. Tick 3, Shortlist. Tick 2, Send a kind no |
| 3 | Booking an interview | Clinics, then candidates | The clinic picks Online, pastes a meeting link, sends. Cut to the candidate's email: Good news, a Join the meeting button, Add to calendar |
| 4 | Hiring as a team | Clinics and groups | Invite a colleague as View only with notes; a note appears under the applicant with their name |
| 5 | Check a registration in 1 tap | Clinics hiring ODs and opticians | Registration on an application, Open the register, Copy number |
| 6 | Apply in 30 seconds | Candidates | Quick Apply, the resume uploads and the role and town fill in, Send. A timer in the corner |
| 7 | Where is my application? | Candidates | The candidate's tracker moving from Sent to Viewed to Shortlisted to Interview |
| 8 | Never miss a closing date | Candidates | Save a job, Follow a clinic, the 1 email a day with a closing soon line |

Instagram after launch: these alternate with the game Reels on Wednesdays, or go on Sundays at 12 pm, so the feed has a game and a product Reel most weeks without going above 1 post a day. Each can also be shared as a native video on LinkedIn. Steve's rule of no Reels on LinkedIn was about the game and song Reels; a 20 second product video with no music is different, so this is **Steve's call**.

**How to film them.** 2 ways: (a) Claude records the demo site in a phone sized browser with the made up data, which keeps everything clean and the same size every time, but needs the demo sign in details, which must be given through the environment's secret settings, never pasted in the chat or the repository; or (b) Steve records on his phone from the demo, and Claude adds the text, the frame and the end screen. Steve to choose.

## 5. What needs Steve

1. Yes or no to the added lines in section 2 (and the softer wording for Post 25).
2. Yes to LinkedIn on Tuesday and Friday, and Reddit staying at 1 discussion a week plus job briefs.
3. The drafts above: edit freely, then they go into the calendar.
4. Showcase Reels: which of the 8 first, and how to film (section 4).
5. Whether the product Reels can also go on LinkedIn as videos.
