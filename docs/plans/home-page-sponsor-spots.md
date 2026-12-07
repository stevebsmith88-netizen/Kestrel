# Home page sponsor spots (idea, not a build item)

Noted 7th December 2026, from Steve's browsing of SaaS communities, where someone asked about charging for sponsored spots on a main page. It matches what Steve and Claude had already discussed. Nothing is built, and nothing here changes the build list or the freeze.

## The idea

A small number of paid spots on the Kestrel Eye Care Jobs home page for suppliers and other eye care businesses. It sits with the sponsored directory listings and premium supplier pages already parked in `docs/marketing/directory-plan.md` and `docs/plans/clinic-and-supplier-pages.md`.

## Name (Steve and Claude, 7th December 2026)

Heading: "Supporting suppliers" (or "Our supporters"), with a small "Sponsored" tag on every tile. "Supporters" alone can sound like donors and softens that it is paid, and Canadian advertising rules expect paid placement to be clearly disclosed. "Partners" is avoided because it implies an endorsement or relationship, which matters while the Eye Recommend separation is open.

## Rules to keep when it is built

- Every spot is labelled "Sponsored", in plain words, where people see it.
- A small fixed number of spots, so the home page stays about jobs.
- Never mixed into job results, and never changes how any job is ranked.
- Never made to look like a job post.
- Public information only for any business shown. No Eye Recommend members, contacts or internal material (see CLAUDE.md, Non negotiables).
- Fair to every supplier on the same terms, with no favourite.
- A sponsor never sees candidate data.
- Wording on the terms, the privacy policy and the help centre is updated when it is built, and goes to the paralegal with the other drafts.

## Why it waits

1. **Separation from Eye Recommend.** Eye Recommend's own suppliers are the likeliest buyers. Selling to them before Steve's disclosure conversation could look like using his day job's relationships. Sponsored listings and supplier promotions already wait for that conversation, and this does too.
2. **Feature freeze, 18th December 2026.** It needs a table, an admin tool, payments and a label, so it is a build after launch.
3. **Trust.** The home page is Kestrel's most valuable space. Candidates must keep trusting that jobs come first.
4. **No audience numbers yet.** A price is easier to defend with real visitor counts. Vercel Web Analytics comes with Pro, so use a few months of real traffic first.

## When to look at it again

- The disclosure conversation has happened, and
- Kestrel has a few months of real traffic and live jobs, and
- Steve asks for it.

Then plan: price per spot per month, number of spots, how a spot is booked and approved (through the admin review, like a job), how payment works (Stripe, with HST), and what a sponsor is told about its results (counts only).

## Open questions for later

- Price and length of a spot.
- Whether spots are sold by role audience (for example optician suppliers).
- Whether the same spot also appears in the newsletter or blog. That would need its own consent and label.

## Featured boost (admin button built 7th December 2026, paid add on later)

Steve wants to be able to go into the admin and press a button to boost any ad to featured, for a variety of reasons (seeding the board, making good after a bad experience, testing the layout, helping a hard to fill role). Later the same feature becomes a paid upgrade.

- Featured ads are not built yet (CLAUDE.md lists featured listings as later; passes already include a featured clinic profile).
- Needs a featured flag and end date on the job (SQL on both databases, read so the site works before the SQL is run, with access tests), a place in search results and on the home page, a "Featured" label, and an admin action saved in `admin_actions` with a reason.
- Never changes what a job says, and never hides other jobs. Same label on a free boost and a paid one.
- The paid version reuses the same flag: a flat price for 30 days, on any single post or pass. Price to be set from real behaviour, after the free launch.
- **Decided and built (Steve, 7th December 2026): the admin button is built now, before the freeze.** Migration 0072 adds `jobs.featured_until`. Read through `featuredColumnReady` in `lib/expected-columns.ts`, so the site works before the SQL is run (nothing is featured and the button is hidden until it is).
- **How it works:** Admin, Jobs, open a live job, Feature this job (`components/AdminBoost.tsx`, `lib/admin-boost-actions.ts`). Choose 7, 14 or 30 days and say why (at least 5 characters). The boost ends by itself on its date, never outlasts the job, and can be changed or ended early. At most 5 jobs are featured at once (`MAX_FEATURED` in `lib/featured.ts`). Each boost is saved in `admin_actions` and in the job's notes. The clinic is not messaged.
- **Where it shows:** a "Featured" label on the job card, the job page and the Admin, Jobs row. Featured jobs are pinned above page 1 of Newest (Find jobs, the province and role pages and the home page list), and left out of the ordinary list so no job repeats. The Best match and Closest sorts are the person's own choice and are not changed. The Google job data does not change.
- **Only the website can write it.** A clinic cannot set it on its own job (access tests for 0072 in `scripts/dev/rls-tests.sql`).
- **Still to do before a paid version:** the price and a purchase flow (Stripe), a line in the terms that Kestrel may feature any job at its discretion (goes to the paralegal), and a short help centre line if clinics ask about the label.

## Fees: what was discussed (no change decided)

The ladder stays as it is in CLAUDE.md (pay as you go at $59, $79 and $99; Clinic pass $199 a month and Clinic pass Plus $349 a month, each for up to 5 live posts; yearly option during the founding period). A credits system was considered and not chosen for now: a pass with live post slots does the same job more simply, avoids unused balances, expiry rules and unearned revenue bookkeeping, and fits how clinics hire in bursts. Revisit with real posting data after the free launch, as with pricing for extra openings.
