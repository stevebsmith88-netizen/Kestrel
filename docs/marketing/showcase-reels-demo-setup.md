# Showcase Reels: filming on the demo site

Started 11th December 2026 (Steve: "You can reach through the demo site"). The showcase Reels in `post-launch-content-plan-2026-12-11.md`, section 4, are filmed on demo.eyecarejobs.ca with sample data only. The demo sends no email and its banner says nothing there is real.

## Sample accounts made for the Reels

Made by Claude on the demo through the normal sign up, so the footage shows data made only for it and nothing from Steve's own demo accounts. The password is kept outside the repository.

| Account | Email | What it holds |
| --- | --- | --- |
| Clinic | `kestrel+reel-clinic@eyecarejobs.ca` (Dana Fairweather) | Northwind Eye Care (sample), independent, Guelph, Ontario. 1 job: Optician, Full time, $28 to $34 an hour, must-haves progressive lens fitting and frame styling, existing vacancy yes, no AI screening, apply through Kestrel |

Candidates come next, once the clinic's job is live: 4 or 5 made up people with made up resumes, applying to the Northwind job so the applicants board, an interview invitation and a kind no can be filmed. Registration numbers: only "I am not registered yet" or a number that cannot belong to a real person, since the Register button opens the real College register.

`supabase/demo/reset.sql` removes all of this. If the demo is reset before filming is finished, the accounts are made again.

## Blocked, 11th December 2026

The demo has `FORCE_PAID_CHECKOUT=yes`, so sending the job for review goes to Stripe's checkout page to save a card. That page cannot be reached from Claude's cloud session, so the job sits as a draft ("No card saved yet"). 1 of these is needed from Steve:

1. Unset `FORCE_PAID_CHECKOUT` in the demo Vercel project (`docs/settings.md` says "`yes` while testing checkout, then unset"), or
2. Sign in to the demo as the clinic above and save Stripe's test card (4242 4242 4242 4242, any future date, any CVC) to send it.

Then approve the job in the demo's Admin, Review queue.
