# Interview calendar and video (Steve, 1st December 2026)

Built: the clinic's own **Add to my calendar** (download, Google, Outlook) and **Join the meeting** on the clinic's application page, shown while the application is at Interview (`app/clinic/applications/[id]/calendar/route.ts`, `candidateName` on `CalendarEvent` in `lib/interview-details.ts`). No SQL. The clinic's copy names the candidate and says "You will call the candidate" for phone interviews. Help topic for clinics updated.

Decided: no built in video platform (VidCruiter, HireVue and similar) and no Zoom account linking. Reasons: enterprise price and partner terms, recorded video is sensitive data (Canadian storage, consent, new vendor, no lawyer yet), those tools score candidates (Kestrel does not rank applicants with AI), and the freeze is 18th December 2026. Clinics already use their own Zoom, Teams or phone.

Revisit after launch only if clinics ask: a reminder before the interview (email or inbox), then possibly a Kestrel hosted room with no recording, after the paralegal has seen it.

## Added 1st December 2026 (no SQL)
- iCloud: "Add to my calendar" downloads a calendar file (.ics) that opens in Apple Calendar (iCloud) and most other calendar apps. A line under the buttons says so, for clinics and candidates.
- Interview reminders (own route `/api/cron/interview-reminders`, `lib/interview-reminder.ts`; first built as step 2b of the daily job, then moved out the same day so a busy day there cannot delay them and so they can run every hour): an interview starting in the next 24 hours gets an inbox message plus an email for the candidate (unless they turned application emails off) and for the clinic owner (unless reminders are off). The inbox message is the "already reminded" record, so a rerun never sends twice. The job runs once a day at 14:00 UTC, so an interview earlier than about 9 am Eastern on the day gets its reminder the day before. Hourly runs would need Vercel Pro.
- Only the clinic owner is reminded, not the rest of the team.

## Reminder timing (1st December 2026)
- Now (Vercel Hobby, 1 run a day): the reminder job runs at 14:30 UTC, after the daily job. Each interview is reminded within the 24 hours before it.
- At launch (Vercel Pro): change the schedule in `vercel.json` from `30 14 * * *` to `0 * * * *` (every hour). Each person is then reminded about 24 hours before their interview. Nothing else changes: the rule is "starts in the next 24 hours, not yet reminded, not booked in the last 3 hours". Hobby refuses a cron more often than daily, so do not change it before Pro.
- Scaling: it has its own 50 second limit, its own run lock and the shared daily email budget. Inbox messages always go; if emails are held back, Steve is told.
- Calendar icons: Apple, Google and Outlook as line icons beside "Add to calendar" (`components/CalendarButtons.tsx`, `Icon.tsx`), the same style as the social icons, for clinics and candidates.
