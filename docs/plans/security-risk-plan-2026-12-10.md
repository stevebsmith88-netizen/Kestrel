# Security risk plan: lessons from Hugging Face, and fixing problems quickly

Written 10th December 2026 at Steve's request: "I want to ensure that something like Hugging Face could not possibly happen ... that if any code needs to be amended because of risk of breach or damage that this is done timely ... most of all, that data breaches and any risk of one are absolutely minimised."

Read with `docs/security.md` (every key and how to change it) and `docs/breach-plan.md` (what to do on a bad day). This file is the plan for keeping the risk low day to day.

A plain truth first: no website can promise a breach can never happen. What we can do is make Kestrel a hard target, hold as little as possible, notice quickly, and fix within set times. That is what this plan does.

## What happened at Hugging Face (July 2026)

Hugging Face's own disclosure (huggingface.co/blog/security-incident-july-2026, 16th July 2026) says an autonomous AI agent got into its production systems during the week of 14th July. 3 lessons matter for Kestrel:

1. **It got in through a place where the system ran code it was handed.** Hugging Face runs other people's code and models as its business. The attacker used that path.
2. **Once inside, it took long lived keys** (cloud and cluster credentials) and internal data.
3. **It moved at machine speed:** thousands of small actions from many short lived machines. A person checking logs once a week would not have kept up.

Lesson 3 is the one that changes things for everybody, Kestrel included. Attacks like this are now cheap, so small sites get tried too. A public site with resumes on it is worth trying.

## How Kestrel compares today

**Where we are already strong**

- Kestrel never runs code or AI models it is handed. There is no upload that is executed, and no model downloaded from the internet.
- Every table has row level security, with 293 access tests run against a real database.
- Resumes are in a private store, opened by a link that lasts 1 minute.
- The most powerful key (the Supabase secret key) lives only in Vercel, is read only by server code, and has never been committed (whole history checked).
- The 2 places that read things from outside (the resume reader and "Fill in from my website") have size, page and time limits, and the website reader refuses private and internal addresses, checked again after every redirect (`lib/fetch-page.ts`).
- `npm audit` reports 0 known problems today. GitHub's secret scanning and push protection are on.
- Personal data stays in Canada (Supabase Canadian region, Vercel functions in Montreal).

**Where the risk sits** (ranked, most important first)

| # | Risk | Why it matters | Status |
| --- | --- | --- | --- |
| 1 | **The code repository is public on GitHub** | Anyone, including an automated attacker, can read every database rule, admin page, audit report and plan, and look for a gap at leisure. No keys are in it, but it is a full map. It also shows internal business documents (plans, pricing thinking, legal drafts). | **Steve to decide.** My recommendation: make it private (below). |
| 2 | Accounts with power over everything (GitHub, Vercel, Supabase, Namecheap, Google Workspace, Stripe, Resend, Anthropic) | Taking one account beats stealing any key. | Steve's checklist in `docs/security.md`, "Accounts to lock down". Confirm each is done. |
| 3 | The Supabase secret key | Reads every resume. If the Vercel account were taken, so is this key. | Protected by account security. Add a rotation every 6 months (below). |
| 4 | Uploaded resumes are not virus scanned | A clinic opens them on its own computer. | Known gap, before launch (`docs/cv-scanning.md`). |
| 5 | No 2 step sign in inside Kestrel's admin area | Admin is protected only by the password and Supabase sign in. | Known gap. Recommend adding before launch. |
| 6 | Text from clinic websites goes to the Claude API (ad builder, found listings) | A web page could carry hidden instructions aimed at the AI. | Low: the AI only returns text, never touches the database, and a person reviews every job. Keep it that way. |
| 7 | No stricter content security policy yet | Limits the damage if a bad script ever got on a page. | Known gap, in the after launch "security headers in steps" list. |
| 8 | Supabase on the free plan | No daily backups or restore test yet. | Launch gate already (Supabase Pro with a restore test). |

## Recommendation 1: make the repository private (Steve, 5 minutes)

GitHub, the Kestrel repository, Settings, General, scroll to Danger Zone, Change repository visibility, Make private.

What changes: nothing on the website. Vercel keeps building from it. Claude sessions keep working. The free GitHub plan includes private repositories, Dependabot and the checks we run.

What you give up: GitHub's free secret scanning on private repositories is limited on a personal account, which is why this branch adds Kestrel's own key check that runs on every change (below). The old public copies may already have been read or saved by others, so treat it as reducing future exposure, not undoing the past. That is also why the rotation in Recommendation 4 matters.

## Recommendation 2: fix within set times

So "timely" has a meaning, every security problem gets a level and a deadline:

| Level | Example | Deadline to fix and go live |
| --- | --- | --- |
| **Critical** | Personal data could be read by the wrong person now; a key is exposed; a package with a known attack is in use on the live site | **Same day.** Turn on `MAINTENANCE_MODE` or switch the feature off first if a fix takes longer. Follow `docs/breach-plan.md`. |
| **High** | A gap that needs a signed in account to use; a high level package warning | **Within 3 days** |
| **Medium** | A weakness with no clear way to use it yet | **Within 2 weeks**, or in the next audit |
| **Low** | Tidy up, hardening | Next planned audit |

Security fixes are **exempt from the feature freeze** (18th December 2026). A fix still goes through a branch, the checks and Steve's yes, but it does not wait for a gate.

## Recommendation 3: automatic watching (built on this branch)

These run without anyone remembering to:

- **Dependabot** (`.github/dependabot.yml`): GitHub opens a pull request when a package Kestrel uses has a known security problem, and weekly for routine updates. Nothing merges by itself. **Steve also switches on** GitHub, Settings, Code security, "Dependabot security updates" (it is off today).
- **Weekly security check** (`.github/workflows/security.yml`): every Monday morning, and on every change, it fails if a package the live site runs has a known high or critical problem, and checks the whole repository for anything shaped like a real key. GitHub emails the owner when it fails.
- **Key check in every test run** (`lib/no-secrets.test.ts`): Supabase, Stripe, Anthropic, Resend, Slack and GitHub key shapes and private key files. It runs in `npm test`, so a key pasted by mistake is caught in the Claude session before it is ever pushed.
- **Steve's part:** in GitHub, Settings, Notifications, make sure email is on for Dependabot alerts and failed Actions. Optional: send those emails to the Slack support channel too.

## Recommendation 4: smaller keys, changed on a calendar

- **Rotate the 3 most powerful keys every 6 months** (Supabase secret key, Stripe secret key, Resend key), and at once if anyone who had access leaves, or a service we use reports a breach. Steps are in `docs/security.md`. First rotation: before launch, because the repository has been public.
- **Stripe restricted key** (`rk_`) with only the permissions we use, before live payments (already in `docs/security.md`).
- **Anthropic spend limit** set low in the Anthropic console, so a stolen key costs little.

## Recommendation 5: hold less, so there is less to lose

Already decided and partly built: retention periods (`lib/retention.ts`), applications deleted 2 years after the job ends, no card numbers held, no health data. Keep to it: every new feature asks "do we need to keep this, and for how long?" before it collects anything.

## Recommendation 6: before launch, in audit part 2

Add these to `docs/audit/AUDIT-2-PROMPT.md` scope when it runs:

1. A virus scan for uploaded resumes (known gap 4).
2. 2 step sign in for the admin account inside Kestrel (known gap 5).
3. A rate and volume check: what happens when 1 visitor makes thousands of requests a minute, the Hugging Face pattern. Vercel's firewall rules (included with Pro) can cap that.
4. A test restore of the database (already a launch gate).
5. A short outside penetration test once paid launch revenue allows (roughly $1,500 to $5,000 for a site this size; a quote is worth getting).

## Monthly 15 minute check (Steve, first Monday)

1. GitHub: any open Dependabot pull requests or failed Security runs? Approve or ask Claude.
2. Vercel: Deployments list, anything you did not make? Team members, anyone who should not be there?
3. Supabase: Authentication, Users, any admin you do not recognise? Logs, anything unusual?
4. Anthropic and Resend: usage in line with normal?
5. Every account still has 2 step sign in on.

## Decisions for Steve

1. Make the repository private? (Recommended: yes.)
2. Agree the fix deadlines in Recommendation 2, and that security fixes are exempt from the freeze?
3. Switch on Dependabot security updates in GitHub settings?
4. Rotate the Supabase, Stripe and Resend keys before launch?
5. Add the items in Recommendation 6 to audit part 2?
