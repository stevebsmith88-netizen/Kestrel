# Steve's demo check after the SQL, 29th November 2026

Everything built on 28th and 29th November 2026 is merged but only partly visible until the SQL is run. This is the order to do it in, and what to click on the demo site (demo.eyecarejobs.ca) to see that each piece works. Use the demo first, then the live site. The cloud session cannot sign in to either site, so none of this has been seen on a real screen yet.

## 1. Run the SQL (both databases, demo first)

1. Open `supabase/combined/run-everything.sql` in the repository, copy all of it.
2. Supabase, SQL Editor, paste, Run. Do the demo project first, then the live project.
3. At the end it prints a list of checks. Every row should say **OK** (one row about the resume store may say NOT YET, which is normal). Anything else, send me the row.
4. It is safe to run twice. It covers migrations 0060 to 0069.

## 2. What to click, feature by feature

Sign in as a demo clinic for items 1 to 5, as a demo candidate for 6 to 8, and as admin for 9.

| # | Feature | Where | You should see |
| --- | --- | --- | --- |
| 1 | Hiring more than 1 person (0065) | Clinic, Post a job | A box "How many people are you hiring for this role?" (1 to 5). Pick 3, submit, approve as admin. The job card and job page show a "Hiring 3" chip. On the applicants page, a "Mark 1 filled" card takes it to 2 without telling anyone. |
| 2 | Must-haves (0069) | Clinic, Post a job, "Must-haves" | Tick up to 5 (software, tests, dispensing and contact lens). A sixth tick says "Choose up to 5". The job page shows "Must have". Languages are not offered, on purpose. |
| 3 | Clinic logo (0067) | Clinic, Clinic profile, "Your logo" at the bottom (owner only) | Upload a PNG or JPG. It appears on your public clinic page, the job page and job cards for an approved job. Replace and Remove work. A team member who is not the owner does not see the card. |
| 4 | Clinic page never disappears (0063) | A clinic's public page | Chips "[n] jobs listed on Kestrel" and "Last listed [month year]". |
| 5 | Reviewer changes the role (no SQL) | Admin, Review queue, any job waiting | "Wrong role? Change it". Changing an assistant job to Optometrist sends it back to the clinic with a note naming $99 and charges nothing. Changing to the same or a lower price changes it in place. |
| 6 | Skills and sharing (0068) | Candidate, Profile and resume, More about you, "Your skills" | Tick a few, leave sharing off, apply to a job. As the clinic, open the application: **no** skills box. Now switch sharing on, save, reopen the application: a "Skills" box marked "Listed by the candidate, not verified by Kestrel". Switch it off again: the box goes. |
| 7 | Match tags (0069 with 0068) | Clinic, the applicants page of a job with must-haves | A line under each applicant: "2 of 5 must-haves listed" for someone who shared, "Skills not shared" for someone who did not. Never "0 of 5". The order stays newest first. |
| 8 | Planning to move to Canada (0066) | Candidate, Profile, under the town | Tick "I am planning to move to Canada". The town becomes optional and the province box reads "The province or territory you plan to move to". Save, apply: the clinic's application page shows "Moving to Canada: Planning to move to Canada, to [province]. Kestrel does not check work status, visas or registration." |
| 9 | Retention (0064) | Nothing to see yet | Nothing falls due until about November 2028. The Admin dashboard daily job line should still say OK after tomorrow's run. |

## 3. Things to look at that I could not check

- The clinic team page spacing (`/clinic/team`). A fix for the invite form and cards lining up is already in the stylesheet from 14th November 2026. If it still looks off on your phone, send me a screenshot.
- The new boxes on a phone (the hiring number, must-haves, skills, logo upload). Check they do not run off the side of the screen.
- Wording on the profile page for the skills sharing tick and the moving tick. They are long sentences and you may want them shorter.

## 4. If anything looks wrong

Do not run the SQL on the live database until the demo passes. If something fails, send me the item number and a screenshot. Nothing here deletes any data.
