# Photos and skills: Step 1 review and decisions

From the "New session" chat of 27th November 2026. That chat read the code, migrations and docs only. It did not open the signed in screens (the cloud session cannot reach the live or demo site), so every screen needs confirming on the demo. Saved here on 28th November 2026 so the review is not lost.

## Steve's decisions (28th November 2026)

- **Sharing is split into separate switches.** Sharing skills is its own switch. A candidate photo, if it is ever built, is a second switch of its own, off by default, shown to a clinic only at the Interview stage.
- **Candidate photos are parked.** Steve's view: not a necessity, and it adds complication. Recommendation: do not build candidate photos for launch. If that is confirmed, only the skills switch is built. Revisit after launch.
- Clinic logos, clinic team photos and candidate skills stay in scope.

## Where things stand (checked against main, 28th November 2026)

| # | Item | Status |
|---|---|---|
| 1 | Clinic logo upload and where it shows | Not built. `logo_url` is in the data model in CLAUDE.md but in no migration, form or page. |
| 2 | Clinic team or workplace photos | Not built. |
| 3 | Candidate profile photo | Not built. Parked (see above). |
| 4 | Candidate skills, tests and equipment | Partly built: only practice software (`candidate_profiles.software_skills`, migration 0034, a fixed list of 8 in `lib/job-tags.ts`). Tests, equipment, dispensing, contact lens skills and languages are not built. |
| 5 | Practice software a candidate knows | Built and private. Used only to lift matching jobs in the candidate's own Recommended for you list. In the candidate's data download. Nobody else sees it. |
| 6 | Skill, software or equipment fields on job posts | Partly built: `tags_software`, `tags_equipment`, `tags_specialties` on jobs (0034), shown on the job page, card and review queue, and used as search filters. No limit of 5 and no must have meaning. |
| 7 | Match tags on the clinic's applicant view | Not built. The applicant list (`lib/applicant-list.ts`) is newest first with no matching. |
| 8 | What a clinic receives with an application | Built for Quick Apply only: a frozen copy (`applications.applicant`) with name, email, phone, role, registered provinces, registration number, years, available from date and LinkedIn, plus the resume and cover letter. Never pay, distance or preferences. For jobs applied to outside Quick Apply the clinic receives nothing from Kestrel. |

## What to reuse

- The private bucket pattern used for resumes (`ensureBucket`, 60 second signed links, cleanup in `deleteAccount` and the daily job).
- The route `app/clinic/applications/[id]/cv/route.ts` as the model for any private file access.
- The tag lists in `lib/job-tags.ts` and the `tags_*` columns, plus the existing display on the job post and card.
- The `applicant` snapshot and the "What the clinic receives" list (`sentDetails` is shared by the apply page and the save, so the screen cannot show less than what is sent).
- The admin removal actions with a logged reason, and the access test file with `npm run test:db`.

## What is new

- Clinic logo and photo fields and storage. Logos and clinic photos are public, so they need a public bucket, a permission and no patients tick, and an image description for each photo.
- Image handling: type check, 4 MB limit, resize, and removal of location data.
- One shared, admin editable skills list (EMR, tests, dispensing and contact lens skills, languages).
- A share skills switch for candidates, off by default.
- Up to 5 must haves per job, shown on the job post.
- Match tags and a "4 of 5 listed" summary on the applicant view, labelled "Listed by the candidate, not verified by Kestrel".
- Updated privacy policy, help pages and terms, as drafts shown to Steve first.

## Database changes (indicative, not to be run until Steve approves)

1. Employer logo path and team photo paths with image descriptions.
2. A `skills` table (name, group, active) that admin edits.
3. Candidate skills (join table or array) and a `share_skills` flag.
4. Job must haves (up to 5, checked by the database).
5. Storage buckets, with access tests for each new table (CLAUDE.md requires them).
6. Only if candidate photos are ever built: a photo path column and an allowed flag.

New columns are read through a tolerant wrapper (like `lib/expected-columns.ts`) so the site works on a database that has not had the SQL. Both databases need the SQL, with the combined file handed over each time.

## Risks and points to settle

1. **Turning sharing off must remove the tags, but applications are frozen copies.** Suggested: read skills live from the profile when a clinic views the application, and only while sharing is on, so switching off and account deletion both work. Check against the masked read rules from migration 0040.
2. **The existing 8 software choices stay private.** Copy them across with sharing off, and change the "Private to you" wording only after the updated wording is approved.
3. **The skills list is fixed in code today.** An admin editable list needs a table, and the `tags_ok` check and the search filters would move to it. Quick regression check on search.
4. **Job tags are unlimited today.** The limit of 5 is a rule change. Suggested: leave existing jobs alone and apply the limit to new saves.
5. **Applications outside Quick Apply carry no data**, so tags can only appear on applications made through Kestrel. Tell clinics in the wording.
6. **There is no image library in the project.** Resizing and removing location data needs one new dependency (`sharp` is the usual choice). It goes against the "keep dependencies few" rule, so it is Steve's call. It is needed for clinic logos and photos as well.
7. **Human rights.** A photo before interview invites bias, which is why any candidate photo would appear only at Interview. Whether Ontario's screening disclosure rules apply to rule based tags is for the paralegal, with the other drafts, since there is no lawyer yet.
8. **Applicant order** is newest first today. The original spec reads "the order they applied". Steve to confirm newest first. Nothing changes until he does.
9. **Anything signed in is unverified.** The phone layout and any direct link test need the demo.

## Next step

Step 2 starts when Steve says go. Suggested order: clinic logo, then skills and the switch, then must haves and match tags. No candidate photo.
