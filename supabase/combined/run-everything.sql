-- KESTREL: everything the database needs, in order (migrations 0001 to 0072), plus a check at the end.
-- Safe to run more than once. Paste ALL of it into the Supabase SQL editor and press Run.

-- ======================================================================
-- 0001_waitlist.sql
-- ======================================================================
-- Kestrel launch waitlist.
-- Rows are written only by the server (app/api/waitlist/route.ts) using the
-- service role key. Row level security is on with no public policies, so the
-- public anon key can neither read nor write this table.

create table if not exists public.waitlist (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  audience      text not null check (audience in ('clinic', 'candidate')),
  first_name    text not null,
  last_name     text,
  email         text not null unique, -- always stored in lower case
  clinic_name   text,
  role          text,
  province      text not null,
  consent       boolean not null check (consent = true),
  consent_text  text not null,
  consent_at    timestamptz not null default now(),
  source        text not null default 'eyecarejobs.ca waitlist',
  unsubscribed_at timestamptz
);

-- One sign up per email address; a repeat sign up updates the existing row.
alter table public.waitlist enable row level security;

-- ======================================================================
-- 0002_accounts.sql
-- ======================================================================
-- Accounts: one profile row per person who signs in.
-- Roles: candidate, clinic or admin. Anyone can sign up as a candidate or a
-- clinic. Nobody can make themselves an admin: that is done once, by hand, in
-- the SQL editor (see the bottom of this file).

create table if not exists public.profiles (
  id                     uuid primary key references auth.users (id) on delete cascade,
  role                   text not null default 'candidate' check (role in ('candidate', 'clinic', 'admin')),
  full_name              text not null default '',
  marketing_consent      boolean not null default false,
  marketing_consent_text text,
  marketing_consent_at   timestamptz,
  created_at             timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Checks the signed in person's role. Security definer so the check itself is
-- not blocked by row level security.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "People can read their own profile" on public.profiles;
create policy "People can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Admins can read every profile" on public.profiles;
create policy "Admins can read every profile"
  on public.profiles for select to authenticated
  using (public.is_admin());

drop policy if exists "People can update their own profile" on public.profiles;
create policy "People can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Signed in people can change their name and nothing else. Role and consent
-- records can only be changed by the server or in the SQL editor.
revoke all on public.profiles from anon;
revoke insert, delete on public.profiles from authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Creates the profile the moment someone signs up. The role comes from the sign
-- up form, and only "clinic" or "candidate" are ever accepted.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  consent boolean := coalesce(new.raw_user_meta_data ->> 'marketing_consent', 'false') = 'true';
begin
  insert into public.profiles (id, role, full_name, marketing_consent, marketing_consent_text, marketing_consent_at)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'clinic' then 'clinic' else 'candidate' end,
    coalesce(left(new.raw_user_meta_data ->> 'full_name', 120), ''),
    consent,
    case when consent then left(new.raw_user_meta_data ->> 'marketing_consent_text', 500) end,
    case when consent then now() end
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Give a profile to anyone who signed up before this file was run.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- TO MAKE YOURSELF THE ADMIN (run this on its own, once, after you have created
-- your account on the site, replacing the email address):
--
--   update public.profiles
--   set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');

-- ======================================================================
-- 0003_profile_names.sql
-- ======================================================================
-- Keep first and last name separately, so people can be greeted by first name.
-- full_name stays, as the two joined together, for places that show a single name.

alter table public.profiles add column if not exists first_name text not null default '';
alter table public.profiles add column if not exists last_name text not null default '';

-- Fill in the names of accounts made before this file was run.
update public.profiles
set first_name = split_part(full_name, ' ', 1),
    last_name = trim(substr(full_name, length(split_part(full_name, ' ', 1)) + 1))
where first_name = '' and last_name = '' and full_name <> '';

-- People can change their own names, and nothing else about their profile.
grant update (first_name, last_name, full_name) on public.profiles to authenticated;

-- The same sign up trigger as before, now reading the two names.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  consent boolean := coalesce(new.raw_user_meta_data ->> 'marketing_consent', 'false') = 'true';
  first text := left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 60);
  last text := left(coalesce(new.raw_user_meta_data ->> 'last_name', ''), 60);
begin
  insert into public.profiles (id, role, first_name, last_name, full_name, marketing_consent, marketing_consent_text, marketing_consent_at)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'clinic' then 'clinic' else 'candidate' end,
    first,
    last,
    trim(concat_ws(' ', first, last)),
    consent,
    case when consent then left(new.raw_user_meta_data ->> 'marketing_consent_text', 500) end,
    case when consent then now() end
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ======================================================================
-- 0004_repair_profiles.sql
-- ======================================================================
-- Repairs accounts that were created without a profile, and makes sure the
-- sign up trigger is in place. Safe to run more than once.

-- 1. The trigger that creates a profile whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  consent boolean := coalesce(new.raw_user_meta_data ->> 'marketing_consent', 'false') = 'true';
  first text := left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 60);
  last text := left(coalesce(new.raw_user_meta_data ->> 'last_name', ''), 60);
begin
  insert into public.profiles (id, role, first_name, last_name, full_name, marketing_consent, marketing_consent_text, marketing_consent_at)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'clinic' then 'clinic' else 'candidate' end,
    first,
    last,
    trim(concat_ws(' ', first, last)),
    consent,
    case when consent then left(new.raw_user_meta_data ->> 'marketing_consent_text', 500) end,
    case when consent then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. A profile for everyone who signed up without one, using the details they gave.
insert into public.profiles (id, role, first_name, last_name, full_name)
select
  u.id,
  case when u.raw_user_meta_data ->> 'role' = 'clinic' then 'clinic' else 'candidate' end,
  left(coalesce(nullif(u.raw_user_meta_data ->> 'first_name', ''), split_part(coalesce(u.raw_user_meta_data ->> 'full_name', ''), ' ', 1)), 60),
  left(coalesce(nullif(u.raw_user_meta_data ->> 'last_name', ''), trim(substr(coalesce(u.raw_user_meta_data ->> 'full_name', ''), length(split_part(coalesce(u.raw_user_meta_data ->> 'full_name', ''), ' ', 1)) + 1))), 60),
  left(coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), trim(concat_ws(' ', u.raw_user_meta_data ->> 'first_name', u.raw_user_meta_data ->> 'last_name'))), 120)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

-- ======================================================================
-- 0005_clinics_and_jobs.sql
-- ======================================================================
-- Clinics and their job postings.
--
-- What the rules below do, in plain English:
--   * A clinic account can create one clinic profile and post jobs for it.
--   * A job starts as a draft, goes "in review" when the clinic submits it, and
--     only an admin can make it live. Clinics can never publish their own jobs.
--   * Anyone on the internet can read live jobs that have not expired, and the
--     clinic details that go with them. Nothing else is public.
--   * The email address a clinic wants applicant alerts sent to is kept in its own
--     private table, so it can never appear on a public page.
--   * Safe to run more than once.

-- People who unsubscribe from marketing email.
alter table public.profiles add column if not exists unsubscribed_at timestamptz;

-- ---------------------------------------------------------------- helpers

create or replace function public.is_clinic()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'clinic'
  );
$$;

-- ---------------------------------------------------------------- clinics

create table if not exists public.employers (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references auth.users (id) on delete cascade,
  clinic_name   text not null check (char_length(clinic_name) between 1 and 160),
  practice_type text not null check (practice_type in ('independent', 'corporate')),
  website       text check (website is null or char_length(website) <= 300),
  province      text not null,
  city          text not null check (char_length(city) between 1 and 80),
  about         text check (about is null or char_length(about) <= 3000),
  status        text not null default 'active' check (status in ('active', 'suspended')),
  claimed       boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create unique index if not exists employers_owner_idx on public.employers (owner_id);

-- Private: where a clinic wants "new applicant" alerts sent. Never public.
create table if not exists public.employer_contacts (
  employer_id  uuid primary key references public.employers (id) on delete cascade,
  notify_email text not null check (char_length(notify_email) between 3 and 254)
);

alter table public.employers enable row level security;
alter table public.employer_contacts enable row level security;

create or replace function public.owns_employer(emp uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.employers
    where id = emp and owner_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------- jobs

create table if not exists public.jobs (
  id                  uuid primary key default gen_random_uuid(),
  employer_id         uuid not null references public.employers (id) on delete cascade,
  title               text not null check (char_length(title) between 1 and 120),
  role_category       text check (role_category in (
                        'Optometrist', 'Optician', 'Optometric assistant or technician',
                        'Practice or clinic manager', 'Patient care or reception')),
  employment_type     text check (employment_type in ('Full time', 'Part time', 'Locum', 'Contract')),
  province            text,
  city                text check (city is null or char_length(city) <= 80),
  pay_period          text check (pay_period in ('year', 'hour')),
  pay_min             numeric(10, 2) check (pay_min is null or pay_min > 0),
  pay_max             numeric(10, 2) check (pay_max is null or pay_max > 0),
  is_existing_vacancy boolean,
  uses_ai_screening   boolean,
  description         text check (description is null or char_length(description) <= 8000),
  apply_method        text not null default 'kestrel' check (apply_method in ('kestrel', 'external')),
  apply_url           text check (apply_url is null or char_length(apply_url) <= 500),
  status              text not null default 'draft' check (status in ('draft', 'in_review', 'live', 'rejected', 'closed', 'expired')),
  review_note         text check (review_note is null or char_length(review_note) <= 1000),
  is_seeded           boolean not null default false,
  source_url          text,
  posted_at           timestamptz,
  expires_at          timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  -- Anything past a draft must be complete, with a pay range that follows the rules:
  -- up to $50,000 wide a year, unless the top of the range is over $200,000.
  constraint jobs_complete_unless_draft check (
    status in ('draft', 'rejected')
    or (
      role_category is not null and employment_type is not null
      and province is not null and city is not null
      and pay_period is not null and pay_min is not null and pay_max is not null
      and pay_max >= pay_min
      and is_existing_vacancy is not null and uses_ai_screening is not null
      and description is not null and char_length(description) >= 50
      and (apply_method = 'kestrel' or apply_url is not null)
      and (
        (case when pay_period = 'hour' then 2080 else 1 end) * (pay_max - pay_min) <= 50000
        or (case when pay_period = 'hour' then 2080 else 1 end) * pay_max > 200000
      )
    )
  ),
  constraint jobs_live_has_dates check (status <> 'live' or (posted_at is not null and expires_at is not null))
);

create index if not exists jobs_employer_idx on public.jobs (employer_id);
create index if not exists jobs_live_idx on public.jobs (status, expires_at, posted_at desc);

alter table public.jobs enable row level security;

create or replace function public.employer_has_live_job(emp uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.jobs
    where employer_id = emp and status = 'live' and expires_at > now()
  );
$$;

-- ---------------------------------------------------------------- who can change what

-- Only moves a clinic is allowed to make: submit a draft, withdraw it, fix a rejected
-- one, or close a live one. Only an admin (or the server) can make a job live.
create or replace function public.enforce_job_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if new.status <> old.status and not (
       (old.status = 'draft' and new.status = 'in_review')
    or (old.status = 'rejected' and new.status in ('draft', 'in_review'))
    or (old.status = 'in_review' and new.status = 'draft')
    or (old.status = 'live' and new.status = 'closed')
  ) then
    raise exception 'That change is not allowed.';
  end if;

  if new.status = old.status and old.status in ('in_review', 'live', 'closed', 'expired')
     and (to_jsonb(new) - 'updated_at') <> (to_jsonb(old) - 'updated_at') then
    raise exception 'This job can no longer be edited.';
  end if;
  return new;
end;
$$;

drop trigger if exists jobs_enforce_changes on public.jobs;
create trigger jobs_enforce_changes
  before update on public.jobs
  for each row execute function public.enforce_job_changes();

create or replace function public.touch_employer()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists employers_touch on public.employers;
create trigger employers_touch
  before update on public.employers
  for each row execute function public.touch_employer();

-- ---------------------------------------------------------------- row level security

-- employers
drop policy if exists "Clinics can read their own profile" on public.employers;
create policy "Clinics can read their own profile"
  on public.employers for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Anyone can read clinics that have live jobs" on public.employers;
create policy "Anyone can read clinics that have live jobs"
  on public.employers for select to anon, authenticated
  using (status = 'active' and public.employer_has_live_job(id));

drop policy if exists "Admins can read every clinic" on public.employers;
create policy "Admins can read every clinic"
  on public.employers for select to authenticated
  using (public.is_admin());

drop policy if exists "Clinic accounts can create their profile" on public.employers;
create policy "Clinic accounts can create their profile"
  on public.employers for insert to authenticated
  with check ((select auth.uid()) = owner_id and public.is_clinic());

drop policy if exists "Clinics can update their own profile" on public.employers;
create policy "Clinics can update their own profile"
  on public.employers for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- employer_contacts (private)
drop policy if exists "Clinics can read their own contact" on public.employer_contacts;
create policy "Clinics can read their own contact"
  on public.employer_contacts for select to authenticated
  using (public.owns_employer(employer_id));

drop policy if exists "Clinics can add their own contact" on public.employer_contacts;
create policy "Clinics can add their own contact"
  on public.employer_contacts for insert to authenticated
  with check (public.owns_employer(employer_id));

drop policy if exists "Clinics can change their own contact" on public.employer_contacts;
create policy "Clinics can change their own contact"
  on public.employer_contacts for update to authenticated
  using (public.owns_employer(employer_id))
  with check (public.owns_employer(employer_id));

-- jobs
drop policy if exists "Anyone can read live jobs" on public.jobs;
create policy "Anyone can read live jobs"
  on public.jobs for select to anon, authenticated
  using (status = 'live' and expires_at > now());

drop policy if exists "Clinics can read their own jobs" on public.jobs;
create policy "Clinics can read their own jobs"
  on public.jobs for select to authenticated
  using (public.owns_employer(employer_id));

drop policy if exists "Admins can read every job" on public.jobs;
create policy "Admins can read every job"
  on public.jobs for select to authenticated
  using (public.is_admin());

drop policy if exists "Clinics can add jobs" on public.jobs;
create policy "Clinics can add jobs"
  on public.jobs for insert to authenticated
  with check (public.owns_employer(employer_id) and status in ('draft', 'in_review'));

drop policy if exists "Clinics can edit their own jobs" on public.jobs;
create policy "Clinics can edit their own jobs"
  on public.jobs for update to authenticated
  using (public.owns_employer(employer_id))
  with check (public.owns_employer(employer_id));

drop policy if exists "Clinics can delete their drafts" on public.jobs;
create policy "Clinics can delete their drafts"
  on public.jobs for delete to authenticated
  using (public.owns_employer(employer_id) and status in ('draft', 'rejected'));

-- ---------------------------------------------------------------- column permissions

revoke all on public.employers, public.employer_contacts, public.jobs from anon, authenticated;

-- Public: only what a job page needs to show.
grant select (id, clinic_name, practice_type, website, province, city, about, claimed) on public.employers to anon;
grant select (id, employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max,
              is_existing_vacancy, uses_ai_screening, description, apply_method, apply_url, status, is_seeded,
              source_url, posted_at, expires_at, created_at)
  on public.jobs to anon;

-- Signed in clinics: their own rows (the policies limit which rows).
grant select on public.employers to authenticated;
grant insert (owner_id, clinic_name, practice_type, website, province, city, about) on public.employers to authenticated;
grant update (clinic_name, practice_type, website, province, city, about) on public.employers to authenticated;

grant select, insert, update on public.employer_contacts to authenticated;

grant select on public.jobs to authenticated;
grant insert (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max,
              is_existing_vacancy, uses_ai_screening, description, apply_method, apply_url, status)
  on public.jobs to authenticated;
grant update (title, role_category, employment_type, province, city, pay_period, pay_min, pay_max,
              is_existing_vacancy, uses_ai_screening, description, apply_method, apply_url, status)
  on public.jobs to authenticated;
grant delete on public.jobs to authenticated;

revoke execute on function public.is_clinic() from public, anon;
grant execute on function public.is_clinic() to authenticated;
revoke execute on function public.owns_employer(uuid) from public, anon;
grant execute on function public.owns_employer(uuid) to authenticated;
grant execute on function public.employer_has_live_job(uuid) to anon, authenticated;
revoke execute on function public.enforce_job_changes() from public, anon, authenticated;

-- ======================================================================
-- 0006_candidates_and_applications.sql
-- ======================================================================
-- Candidates: a private profile, a saved CV, and job applications.
--
-- In plain English:
--   * A candidate's profile is visible to that candidate only. A clinic sees a candidate's
--     details only through an application that candidate sent to that clinic, and only the
--     details as they were when they applied (a snapshot).
--   * A clinic can see applications to its own jobs, and nothing else.
--   * Clinics' private notes are in their own table, which candidates cannot read.
--   * CV files live in a private storage bucket. Nobody can read them directly. The server
--     hands out a link that works for one minute, after checking who is asking.
--   * Writes to applications go through the server, which checks who is allowed, so these
--     tables only grant read access to the browser.
--   * Safe to run more than once.

-- ---------------------------------------------------------------- candidate profiles

create table if not exists public.candidate_profiles (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  profession         text check (profession is null or profession in (
                       'Optometrist', 'Optician', 'Optometric assistant or technician',
                       'Practice or clinic manager', 'Patient care or reception')),
  licensed_provinces text[] not null default '{}',
  years_experience   text check (years_experience is null or years_experience in (
                       'Under 1 year', '1 to 4 years', '5 to 9 years', '10 or more years')),
  available_from     date,
  phone              text check (phone is null or char_length(phone) <= 30),
  cv_path            text,
  cv_filename        text check (cv_filename is null or char_length(cv_filename) <= 200),
  cv_uploaded_at     timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

alter table public.candidate_profiles enable row level security;

create or replace function public.touch_candidate_profile()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists candidate_profiles_touch on public.candidate_profiles;
create trigger candidate_profiles_touch
  before update on public.candidate_profiles
  for each row execute function public.touch_candidate_profile();

drop policy if exists "Candidates can read their own profile" on public.candidate_profiles;
create policy "Candidates can read their own profile"
  on public.candidate_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Candidates can create their own profile" on public.candidate_profiles;
create policy "Candidates can create their own profile"
  on public.candidate_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Candidates can change their own profile" on public.candidate_profiles;
create policy "Candidates can change their own profile"
  on public.candidate_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------- applications

create table if not exists public.applications (
  id                uuid primary key default gen_random_uuid(),
  job_id            uuid not null references public.jobs (id) on delete cascade,
  candidate_id      uuid not null references auth.users (id) on delete cascade,
  status            text not null default 'applied' check (status in (
                      'applied', 'viewed', 'shortlisted', 'interview', 'offer',
                      'not_selected', 'role_filled', 'kept', 'no_update', 'withdrawn')),
  cover_letter      text check (cover_letter is null or char_length(cover_letter) <= 5000),
  keep_details      boolean not null default false,
  -- What the clinic is allowed to see, as it was on the day they applied.
  applicant         jsonb not null,
  cv_path           text,
  cv_filename       text,
  -- What the candidate saw about the job, kept even after the job closes.
  job_title         text not null,
  clinic_name       text not null,
  job_location      text not null,
  clinic_message    text check (clinic_message is null or char_length(clinic_message) <= 1500),
  viewed_at         timestamptz,
  status_changed_at timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (job_id, candidate_id)
);

create index if not exists applications_candidate_idx on public.applications (candidate_id, created_at desc);
create index if not exists applications_job_idx on public.applications (job_id, status);

create table if not exists public.application_events (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  status         text not null,
  note           text check (note is null or char_length(note) <= 1500),
  created_at     timestamptz not null default now()
);

create index if not exists application_events_idx on public.application_events (application_id, created_at);

-- Private to the clinic. Candidates cannot read this table.
create table if not exists public.application_notes (
  application_id uuid primary key references public.applications (id) on delete cascade,
  note           text not null check (char_length(note) <= 3000),
  updated_at     timestamptz not null default now()
);

alter table public.applications enable row level security;
alter table public.application_events enable row level security;
alter table public.application_notes enable row level security;

create or replace function public.owns_job(job uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.jobs j
    join public.employers e on e.id = j.employer_id
    where j.id = job and e.owner_id = (select auth.uid())
  );
$$;

create or replace function public.owns_application_job(app uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    join public.employers e on e.id = j.employer_id
    where a.id = app and e.owner_id = (select auth.uid())
  );
$$;

drop policy if exists "Candidates can read their own applications" on public.applications;
create policy "Candidates can read their own applications"
  on public.applications for select to authenticated
  using ((select auth.uid()) = candidate_id);

drop policy if exists "Clinics can read applications to their jobs" on public.applications;
create policy "Clinics can read applications to their jobs"
  on public.applications for select to authenticated
  using (public.owns_job(job_id));

drop policy if exists "People can read the history of applications they can see" on public.application_events;
create policy "People can read the history of applications they can see"
  on public.application_events for select to authenticated
  using (
    exists (select 1 from public.applications a where a.id = application_id and a.candidate_id = (select auth.uid()))
    or public.owns_application_job(application_id)
  );

drop policy if exists "Clinics can read their notes" on public.application_notes;
create policy "Clinics can read their notes"
  on public.application_notes for select to authenticated
  using (public.owns_application_job(application_id));

drop policy if exists "Clinics can add notes" on public.application_notes;
create policy "Clinics can add notes"
  on public.application_notes for insert to authenticated
  with check (public.owns_application_job(application_id));

drop policy if exists "Clinics can change their notes" on public.application_notes;
create policy "Clinics can change their notes"
  on public.application_notes for update to authenticated
  using (public.owns_application_job(application_id))
  with check (public.owns_application_job(application_id));

-- ---------------------------------------------------------------- permissions

revoke all on public.candidate_profiles, public.applications, public.application_events, public.application_notes from anon, authenticated;

-- Candidates edit their own details. The CV columns are set by the server only, so a
-- candidate can never point their profile at someone else's file.
grant select on public.candidate_profiles to authenticated;
grant insert (user_id, profession, licensed_provinces, years_experience, available_from, phone) on public.candidate_profiles to authenticated;
grant update (profession, licensed_provinces, years_experience, available_from, phone) on public.candidate_profiles to authenticated;

grant select on public.applications to authenticated;
grant select on public.application_events to authenticated;
grant select, insert, update on public.application_notes to authenticated;

revoke execute on function public.owns_job(uuid) from public, anon;
grant execute on function public.owns_job(uuid) to authenticated;
revoke execute on function public.owns_application_job(uuid) from public, anon;
grant execute on function public.owns_application_job(uuid) to authenticated;

-- ======================================================================
-- 0007_housekeeping.sql
-- ======================================================================
-- Small additions for the automatic housekeeping and the ad builder. Safe to run more than once.

-- When a clinic was last reminded that an application is still unopened.
alter table public.applications add column if not exists reminded_at timestamptz;

-- Every time someone uses the ad builder, so use can be capped. Server only.
create table if not exists public.ad_builder_uses (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists ad_builder_uses_user_idx on public.ad_builder_uses (user_id, created_at desc);

alter table public.ad_builder_uses enable row level security;
revoke all on public.ad_builder_uses from anon, authenticated;

-- ======================================================================
-- 0008_job_alerts.sql
-- ======================================================================
-- Job alerts: a candidate asks to be emailed when new jobs match what they are looking for.
-- Each person can set up to 5. The daily housekeeping job sends the emails. Safe to run more than once.

create table if not exists public.job_alerts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  role_category text check (role_category is null or role_category in (
                  'Optometrist', 'Optician', 'Optometric assistant or technician',
                  'Practice or clinic manager', 'Patient care or reception')),
  province      text check (province is null or char_length(province) <= 40),
  practice_type text check (practice_type is null or practice_type in ('independent', 'corporate')),
  -- Only jobs posted after this moment are included in the next email.
  last_sent_at  timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

create index if not exists job_alerts_user_idx on public.job_alerts (user_id);

alter table public.job_alerts enable row level security;

create or replace function public.limit_job_alerts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.job_alerts where user_id = new.user_id) >= 5 then
    raise exception 'You can have up to 5 job alerts.';
  end if;
  return new;
end;
$$;

drop trigger if exists job_alerts_limit on public.job_alerts;
create trigger job_alerts_limit
  before insert on public.job_alerts
  for each row execute function public.limit_job_alerts();

drop policy if exists "People can read their own alerts" on public.job_alerts;
create policy "People can read their own alerts"
  on public.job_alerts for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "People can add their own alerts" on public.job_alerts;
create policy "People can add their own alerts"
  on public.job_alerts for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "People can remove their own alerts" on public.job_alerts;
create policy "People can remove their own alerts"
  on public.job_alerts for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.job_alerts from anon, authenticated;
grant select on public.job_alerts to authenticated;
grant insert (user_id, role_category, province, practice_type) on public.job_alerts to authenticated;
grant delete on public.job_alerts to authenticated;

revoke execute on function public.limit_job_alerts() from public, anon, authenticated;

-- ======================================================================
-- 0009_alert_frequency_and_posting_safeguards.sql
-- ======================================================================
-- Job alert frequency, and safeguards against recruiters and spam. Safe to run more than once.

-- 1. Each alert can arrive daily, weekly or monthly. Weekly is the default so inboxes stay calm.
alter table public.job_alerts add column if not exists frequency text not null default 'weekly';
alter table public.job_alerts drop constraint if exists job_alerts_frequency_check;
alter table public.job_alerts add constraint job_alerts_frequency_check check (frequency in ('daily', 'weekly', 'monthly'));
grant insert (user_id, role_category, province, practice_type, frequency) on public.job_alerts to authenticated;

-- 2. A clinic confirms it is hiring directly, not as a recruiter or agency. The date is kept as a record.
alter table public.employers add column if not exists direct_hire_confirmed_at timestamptz;
grant insert (owner_id, clinic_name, practice_type, website, province, city, about, direct_hire_confirmed_at) on public.employers to authenticated;
grant update (clinic_name, practice_type, website, province, city, about, direct_hire_confirmed_at) on public.employers to authenticated;

-- 3. A clinic can have at most 10 open jobs (drafts, in review or live) at a time.
create or replace function public.limit_open_jobs()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.jobs where employer_id = new.employer_id and status in ('draft', 'in_review', 'live')) >= 10 then
    raise exception 'You can have up to 10 open jobs at a time. Close or delete one to add another.';
  end if;
  return new;
end;
$$;

drop trigger if exists jobs_limit_open on public.jobs;
create trigger jobs_limit_open
  before insert on public.jobs
  for each row execute function public.limit_open_jobs();

revoke execute on function public.limit_open_jobs() from public, anon, authenticated;

-- ======================================================================
-- 0010_job_reports.sql
-- ======================================================================
-- "Report this job": anyone can tell us about a post that looks wrong. Reports are written by the
-- server only, and only admins can read them. Safe to run more than once.

create table if not exists public.job_reports (
  id             uuid primary key default gen_random_uuid(),
  job_id         uuid not null references public.jobs (id) on delete cascade,
  reason         text not null check (reason in (
                   'scam', 'recruiter', 'discrimination', 'misleading', 'filled', 'other')),
  details        text check (details is null or char_length(details) <= 1000),
  -- Optional. Only used to write back to the person who reported.
  reporter_email text check (reporter_email is null or char_length(reporter_email) <= 254),
  status         text not null default 'open' check (status in ('open', 'job_removed', 'dismissed')),
  created_at     timestamptz not null default now(),
  handled_at     timestamptz
);

create index if not exists job_reports_open_idx on public.job_reports (status, created_at);
create index if not exists job_reports_job_idx on public.job_reports (job_id);

alter table public.job_reports enable row level security;

drop policy if exists "Admins can read reports" on public.job_reports;
create policy "Admins can read reports"
  on public.job_reports for select to authenticated
  using (public.is_admin());

revoke all on public.job_reports from anon, authenticated;
grant select on public.job_reports to authenticated;

-- ======================================================================
-- 0011_do_not_email.sql
-- ======================================================================
-- The do not email list. When someone unsubscribes, or asks us to stop, their address goes here
-- and no marketing or outreach email is ever sent to it again, however many jobs they post later.
-- An entry is either a full address (name@clinic.ca) or a whole domain (@clinic.ca).
-- Written by the server only. Safe to run more than once.

create table if not exists public.email_suppressions (
  id         uuid primary key default gen_random_uuid(),
  address    text not null unique check (address = lower(address) and char_length(address) between 3 and 254),
  reason     text not null check (reason in ('unsubscribed', 'asked_to_stop', 'bounced', 'complaint', 'admin')),
  source     text check (source is null or char_length(source) <= 200),
  created_at timestamptz not null default now()
);

alter table public.email_suppressions enable row level security;

drop policy if exists "Admins can read the do not email list" on public.email_suppressions;
create policy "Admins can read the do not email list"
  on public.email_suppressions for select to authenticated
  using (public.is_admin());

revoke all on public.email_suppressions from anon, authenticated;
grant select on public.email_suppressions to authenticated;

-- ======================================================================
-- 0012_claim_listing.sql
-- ======================================================================
-- Claim your listing. A clinic whose job we found on its own website can claim it. Safe to run more than once.

-- 1. A listing we found has no owner until someone claims it.
alter table public.employers alter column owner_id drop not null;

-- 2. Claims. Written by the server only. A person can read their own, and admins can read all.
create table if not exists public.listing_claims (
  id               uuid primary key default gen_random_uuid(),
  employer_id      uuid not null references public.employers (id) on delete cascade,
  user_id          uuid not null references auth.users (id) on delete cascade,
  claimant_name    text not null default '' check (char_length(claimant_name) <= 120),
  claimant_email   text not null check (char_length(claimant_email) <= 254),
  role_at_clinic   text not null check (role_at_clinic in ('Owner', 'Practice manager', 'Hiring manager', 'Other')),
  -- email: confirmed by a link sent to an address at the clinic's own website. manual: checked by a person.
  method           text not null check (method in ('email', 'manual')),
  note             text check (note is null or char_length(note) <= 1000),
  status           text not null default 'pending_email' check (status in ('pending_email', 'pending_review', 'approved', 'rejected', 'expired')),
  token_hash       text,
  token_expires_at timestamptz,
  decision_note    text check (decision_note is null or char_length(decision_note) <= 1000),
  created_at       timestamptz not null default now(),
  verified_at      timestamptz,
  decided_at       timestamptz
);

create index if not exists listing_claims_status_idx on public.listing_claims (status, created_at);
create index if not exists listing_claims_user_idx on public.listing_claims (user_id, created_at);
-- One open claim per person per clinic.
create unique index if not exists listing_claims_open_idx on public.listing_claims (employer_id, user_id) where status in ('pending_email', 'pending_review');

alter table public.listing_claims enable row level security;

drop policy if exists "People can read their own claims" on public.listing_claims;
create policy "People can read their own claims"
  on public.listing_claims for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Admins can read every claim" on public.listing_claims;
create policy "Admins can read every claim"
  on public.listing_claims for select to authenticated
  using (public.is_admin());

revoke all on public.listing_claims from anon, authenticated;
grant select (id, employer_id, user_id, claimant_name, claimant_email, role_at_clinic, method, note, status, decision_note, created_at, verified_at, decided_at)
  on public.listing_claims to authenticated;

-- ======================================================================
-- 0013_field_roles.sql
-- ======================================================================
-- Field based roles (sales and territory representatives, trainers, field service technicians and
-- similar) and suppliers or manufacturers as employers. Safe to run more than once.

-- 1. More role categories, everywhere a role is checked.
alter table public.jobs drop constraint if exists jobs_role_category_check;
alter table public.jobs add constraint jobs_role_category_check check (role_category in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

alter table public.candidate_profiles drop constraint if exists candidate_profiles_profession_check;
alter table public.candidate_profiles add constraint candidate_profiles_profession_check check (profession is null or profession in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

alter table public.job_alerts drop constraint if exists job_alerts_role_category_check;
alter table public.job_alerts add constraint job_alerts_role_category_check check (role_category is null or role_category in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

-- 2. Suppliers and manufacturers can have an employer profile too.
alter table public.employers drop constraint if exists employers_practice_type_check;
alter table public.employers add constraint employers_practice_type_check check (practice_type in ('independent', 'corporate', 'supplier'));

alter table public.job_alerts drop constraint if exists job_alerts_practice_type_check;
alter table public.job_alerts add constraint job_alerts_practice_type_check check (practice_type is null or practice_type in ('independent', 'corporate', 'supplier'));

-- 3. Where the person works, the area a field based person covers, and any extra pay such as commission.
alter table public.jobs add column if not exists work_arrangement text not null default 'on_site';
alter table public.jobs drop constraint if exists jobs_work_arrangement_check;
alter table public.jobs add constraint jobs_work_arrangement_check check (work_arrangement in ('on_site', 'field'));

alter table public.jobs add column if not exists territory text;
alter table public.jobs drop constraint if exists jobs_territory_check;
alter table public.jobs add constraint jobs_territory_check check (territory is null or char_length(territory) <= 200);

alter table public.jobs add column if not exists pay_extras text;
alter table public.jobs drop constraint if exists jobs_pay_extras_check;
alter table public.jobs add constraint jobs_pay_extras_check check (pay_extras is null or char_length(pay_extras) <= 300);

-- A field based job that is submitted or live must say what area it covers.
alter table public.jobs drop constraint if exists jobs_field_has_area;
alter table public.jobs add constraint jobs_field_has_area check (
  work_arrangement <> 'field' or status in ('draft', 'rejected') or (territory is not null and char_length(territory) >= 3));

-- 4. Who can see and change the new columns.
grant select (work_arrangement, territory, pay_extras) on public.jobs to anon;
grant insert (work_arrangement, territory, pay_extras) on public.jobs to authenticated;
grant update (work_arrangement, territory, pay_extras) on public.jobs to authenticated;

-- ======================================================================
-- 0014_live_edits_and_waitlist_confirmation.sql
-- ======================================================================
-- 1. A clinic can edit a live job. The edit sends it back to review, so nothing changes on the public
--    site until a person has read it. The 30 days it started with keep running (only an admin can change the dates).
-- 2. The waitlist confirms email addresses with a link. Safe to run more than once.

create or replace function public.enforce_job_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if new.status <> old.status and not (
       (old.status = 'draft' and new.status = 'in_review')
    or (old.status = 'rejected' and new.status in ('draft', 'in_review'))
    or (old.status = 'in_review' and new.status = 'draft')
    or (old.status = 'live' and new.status in ('closed', 'in_review'))
  ) then
    raise exception 'That change is not allowed.';
  end if;

  if new.status = old.status and old.status in ('in_review', 'live', 'closed', 'expired')
     and (to_jsonb(new) - 'updated_at') <> (to_jsonb(old) - 'updated_at') then
    raise exception 'This job can no longer be edited.';
  end if;
  return new;
end;
$$;

alter table public.waitlist add column if not exists confirmed_at timestamptz;
alter table public.waitlist add column if not exists confirmation_sent_at timestamptz;

-- ======================================================================
-- 0015_templates_and_drafts.sql
-- ======================================================================
-- Saved templates and drafts. Safe to run more than once.
--  * job_templates: a clinic keeps up to 20 job templates to start new posts from.
--  * cover_letter_templates: a candidate keeps up to 5 cover letters to start from.
--  * application_drafts: a candidate's half written cover letter for a job, to come back to.
-- Each person can only see and change their own.

create or replace function public.touch_row()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- job templates
-- The two questions every post must answer (existing vacancy, AI screening) are deliberately not saved,
-- so they are answered fresh for each post.
create table if not exists public.job_templates (
  id              uuid primary key default gen_random_uuid(),
  employer_id     uuid not null references public.employers (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 80),
  title           text check (title is null or char_length(title) <= 120),
  role_category   text check (role_category is null or role_category in (
                    'Optometrist', 'Optician', 'Optometric assistant or technician',
                    'Practice or clinic manager', 'Patient care or reception',
                    'Sales or territory representative', 'Trainer or clinical educator',
                    'Field service or equipment technician', 'Account or practice development manager')),
  employment_type text check (employment_type is null or employment_type in ('Full time', 'Part time', 'Locum', 'Contract')),
  province        text,
  city            text check (city is null or char_length(city) <= 80),
  pay_period      text check (pay_period is null or pay_period in ('year', 'hour')),
  pay_min         numeric(10, 2) check (pay_min is null or pay_min > 0),
  pay_max         numeric(10, 2) check (pay_max is null or pay_max > 0),
  description     text check (description is null or char_length(description) <= 8000),
  apply_method    text not null default 'kestrel' check (apply_method in ('kestrel', 'external')),
  apply_url       text check (apply_url is null or char_length(apply_url) <= 500),
  work_arrangement text not null default 'on_site' check (work_arrangement in ('on_site', 'field')),
  territory       text check (territory is null or char_length(territory) <= 200),
  pay_extras      text check (pay_extras is null or char_length(pay_extras) <= 300),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (employer_id, name)
);

create or replace function public.limit_job_templates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.job_templates where employer_id = new.employer_id) >= 20 then
    raise exception 'You can save up to 20 templates. Delete one to add another.';
  end if;
  return new;
end;
$$;

drop trigger if exists job_templates_limit on public.job_templates;
create trigger job_templates_limit before insert on public.job_templates for each row execute function public.limit_job_templates();
drop trigger if exists job_templates_touch on public.job_templates;
create trigger job_templates_touch before update on public.job_templates for each row execute function public.touch_row();

alter table public.job_templates enable row level security;
drop policy if exists "Clinics can read their templates" on public.job_templates;
create policy "Clinics can read their templates" on public.job_templates for select to authenticated using (public.owns_employer(employer_id));
drop policy if exists "Clinics can add templates" on public.job_templates;
create policy "Clinics can add templates" on public.job_templates for insert to authenticated with check (public.owns_employer(employer_id));
drop policy if exists "Clinics can change their templates" on public.job_templates;
create policy "Clinics can change their templates" on public.job_templates for update to authenticated using (public.owns_employer(employer_id)) with check (public.owns_employer(employer_id));
drop policy if exists "Clinics can delete their templates" on public.job_templates;
create policy "Clinics can delete their templates" on public.job_templates for delete to authenticated using (public.owns_employer(employer_id));

revoke all on public.job_templates from anon, authenticated;
grant select, delete on public.job_templates to authenticated;
grant insert (employer_id, name, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, description, apply_method, apply_url, work_arrangement, territory, pay_extras)
  on public.job_templates to authenticated;
grant update (name, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, description, apply_method, apply_url, work_arrangement, territory, pay_extras)
  on public.job_templates to authenticated;

-- ---------------------------------------------------------------- cover letter templates
create table if not exists public.cover_letter_templates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 80),
  body       text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create or replace function public.limit_cover_letter_templates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.cover_letter_templates where user_id = new.user_id) >= 5 then
    raise exception 'You can save up to 5 cover letters. Delete one to add another.';
  end if;
  return new;
end;
$$;

drop trigger if exists cover_letter_templates_limit on public.cover_letter_templates;
create trigger cover_letter_templates_limit before insert on public.cover_letter_templates for each row execute function public.limit_cover_letter_templates();
drop trigger if exists cover_letter_templates_touch on public.cover_letter_templates;
create trigger cover_letter_templates_touch before update on public.cover_letter_templates for each row execute function public.touch_row();

alter table public.cover_letter_templates enable row level security;
drop policy if exists "People can read their cover letters" on public.cover_letter_templates;
create policy "People can read their cover letters" on public.cover_letter_templates for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "People can add cover letters" on public.cover_letter_templates;
create policy "People can add cover letters" on public.cover_letter_templates for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "People can change their cover letters" on public.cover_letter_templates;
create policy "People can change their cover letters" on public.cover_letter_templates for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "People can delete their cover letters" on public.cover_letter_templates;
create policy "People can delete their cover letters" on public.cover_letter_templates for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.cover_letter_templates from anon, authenticated;
grant select, delete on public.cover_letter_templates to authenticated;
grant insert (user_id, name, body) on public.cover_letter_templates to authenticated;
grant update (name, body) on public.cover_letter_templates to authenticated;

-- ---------------------------------------------------------------- application drafts
create table if not exists public.application_drafts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  job_id       uuid not null references public.jobs (id) on delete cascade,
  cover_letter text not null default '' check (char_length(cover_letter) <= 5000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, job_id)
);

create or replace function public.limit_application_drafts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.application_drafts where user_id = new.user_id) >= 50 then
    raise exception 'You have a lot of saved drafts. Finish or delete some first.';
  end if;
  return new;
end;
$$;

drop trigger if exists application_drafts_limit on public.application_drafts;
create trigger application_drafts_limit before insert on public.application_drafts for each row execute function public.limit_application_drafts();
drop trigger if exists application_drafts_touch on public.application_drafts;
create trigger application_drafts_touch before update on public.application_drafts for each row execute function public.touch_row();

alter table public.application_drafts enable row level security;
drop policy if exists "People can read their drafts" on public.application_drafts;
create policy "People can read their drafts" on public.application_drafts for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "People can add drafts" on public.application_drafts;
create policy "People can add drafts" on public.application_drafts for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "People can change their drafts" on public.application_drafts;
create policy "People can change their drafts" on public.application_drafts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "People can delete their drafts" on public.application_drafts;
create policy "People can delete their drafts" on public.application_drafts for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.application_drafts from anon, authenticated;
grant select, delete on public.application_drafts to authenticated;
grant insert (user_id, job_id, cover_letter) on public.application_drafts to authenticated;
grant update (cover_letter) on public.application_drafts to authenticated;

revoke execute on function public.limit_job_templates() from public, anon, authenticated;
revoke execute on function public.limit_cover_letter_templates() from public, anon, authenticated;
revoke execute on function public.limit_application_drafts() from public, anon, authenticated;

-- ======================================================================
-- 0016_email_preferences.sql
-- ======================================================================
-- Email preferences people can change themselves on their Account page. Safe to run more than once.
--  * Candidates can turn off emails about their applications.
--  * Clinics can turn off new applicant emails and the reminders about unopened applications.
-- Emails about security (password resets, email changes) and about an account (a job taken down) are always sent.

alter table public.profiles add column if not exists notify_application_updates boolean not null default true;
alter table public.employer_contacts add column if not exists notify_new_applications boolean not null default true;
alter table public.employer_contacts add column if not exists notify_reminders boolean not null default true;

-- ======================================================================
-- 0017_google_signin.sql
-- ======================================================================
-- Sign in with Google. Safe to run more than once.
--  * People who sign up with Google have not yet said whether they are a candidate or a clinic, so their
--    account starts as "type not confirmed" and they are asked on the first visit.
--  * Google gives a first and last name, so use them when our own sign up form was not used.

alter table public.profiles add column if not exists account_type_confirmed boolean not null default true;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  whole text := coalesce(nullif(meta ->> 'full_name', ''), nullif(meta ->> 'name', ''), '');
  consent boolean := coalesce(meta ->> 'marketing_consent', 'false') = 'true';
  first text := left(coalesce(nullif(meta ->> 'first_name', ''), nullif(meta ->> 'given_name', ''), split_part(whole, ' ', 1)), 60);
  last text := left(coalesce(nullif(meta ->> 'last_name', ''), nullif(meta ->> 'family_name', ''), trim(substr(whole, length(split_part(whole, ' ', 1)) + 1))), 60);
  chose boolean := coalesce((meta ->> 'role') in ('clinic', 'candidate'), false);
  by_email boolean := coalesce(new.raw_app_meta_data ->> 'provider', 'email') = 'email';
begin
  insert into public.profiles (id, role, first_name, last_name, full_name, marketing_consent, marketing_consent_text, marketing_consent_at, account_type_confirmed)
  values (
    new.id,
    case when meta ->> 'role' = 'clinic' then 'clinic' else 'candidate' end,
    first,
    last,
    trim(concat_ws(' ', first, last)),
    consent,
    case when consent then left(meta ->> 'marketing_consent_text', 500) end,
    case when consent then now() end,
    chose or by_email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ======================================================================
-- 0018_terms_record.sql
-- ======================================================================
-- Record which terms a person agreed to, and when. Safe to run more than once.
--  * Email sign ups now agree to the terms of use as well as the privacy policy (Google sign ups already did).
--  * The sign up form sends the terms version in the sign up details, and this saves it on the profile.
--  * People who signed up before this file was run have no record (the columns stay empty).

alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.profiles add column if not exists terms_version text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  whole text := coalesce(nullif(meta ->> 'full_name', ''), nullif(meta ->> 'name', ''), '');
  consent boolean := coalesce(meta ->> 'marketing_consent', 'false') = 'true';
  first text := left(coalesce(nullif(meta ->> 'first_name', ''), nullif(meta ->> 'given_name', ''), split_part(whole, ' ', 1)), 60);
  last text := left(coalesce(nullif(meta ->> 'last_name', ''), nullif(meta ->> 'family_name', ''), trim(substr(whole, length(split_part(whole, ' ', 1)) + 1))), 60);
  chose boolean := coalesce((meta ->> 'role') in ('clinic', 'candidate'), false);
  by_email boolean := coalesce(new.raw_app_meta_data ->> 'provider', 'email') = 'email';
  terms text := left(nullif(meta ->> 'terms_version', ''), 40);
begin
  insert into public.profiles (id, role, first_name, last_name, full_name, marketing_consent, marketing_consent_text, marketing_consent_at, account_type_confirmed, terms_version, terms_accepted_at)
  values (
    new.id,
    case when meta ->> 'role' = 'clinic' then 'clinic' else 'candidate' end,
    first,
    last,
    trim(concat_ws(' ', first, last)),
    consent,
    case when consent then left(meta ->> 'marketing_consent_text', 500) end,
    case when consent then now() end,
    chose or by_email,
    terms,
    case when terms is not null then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ======================================================================
-- 0019_data_safety.sql
-- ======================================================================
-- Data safety fixes from the 30th October 2026 audit. Safe to run more than once.
--  1. A job that has ever been live, or has any application, can no longer be deleted by the clinic. It can be closed instead,
--     so candidates keep their record of having applied.
--  2. A draft or rejected job that was once live can be closed (it could only be deleted before).
--  3. When a live job is edited, the wording candidates were seeing is kept (job_versions), so the review queue can compare.
--  4. The "10 open jobs" limit can no longer be beaten by sending two posts at the same moment.
--  5. A small record that an account was deleted (no names or emails), for Steve's own records.

-- 1. who may delete a job
create or replace function public.job_has_applications(job uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.applications where job_id = job);
$$;
revoke execute on function public.job_has_applications(uuid) from public, anon;
grant execute on function public.job_has_applications(uuid) to authenticated;

drop policy if exists "Clinics can delete their drafts" on public.jobs;
create policy "Clinics can delete their drafts"
  on public.jobs for delete to authenticated
  using (
    public.owns_employer(employer_id)
    and status in ('draft', 'rejected')
    and posted_at is null
    and not public.job_has_applications(id)
  );

-- 2. a job that was live can be closed from a draft or rejected state
create or replace function public.enforce_job_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if new.status <> old.status and not (
       (old.status = 'draft' and new.status = 'in_review')
    or (old.status = 'rejected' and new.status in ('draft', 'in_review'))
    or (old.status = 'in_review' and new.status = 'draft')
    or (old.status = 'live' and new.status in ('closed', 'in_review'))
    or (old.status in ('draft', 'rejected') and new.status = 'closed' and old.posted_at is not null)
  ) then
    raise exception 'That change is not allowed.';
  end if;

  if new.status = old.status and old.status in ('in_review', 'live', 'closed', 'expired')
     and (to_jsonb(new) - 'updated_at') <> (to_jsonb(old) - 'updated_at') then
    raise exception 'This job can no longer be edited.';
  end if;
  return new;
end;
$$;

-- a job that was once live can be closed even if its draft was later changed and left incomplete
-- "not valid": existing rows are not re-checked against this earlier version, so the whole file can be run again on a database that already
-- holds found listings (which migration 0023 allows to leave the 2 questions empty). Migration 0023 then sets the final rule and checks every row.
alter table public.jobs drop constraint if exists jobs_complete_unless_draft;
alter table public.jobs add constraint jobs_complete_unless_draft check (
  status in ('draft', 'rejected')
  or (status = 'closed' and posted_at is not null)
  or (
    role_category is not null and employment_type is not null
    and province is not null and city is not null
    and pay_period is not null and pay_min is not null and pay_max is not null
    and pay_max >= pay_min
    and is_existing_vacancy is not null and uses_ai_screening is not null
    and description is not null and char_length(description) >= 50
    and (apply_method = 'kestrel' or apply_url is not null)
    and (
      (case when pay_period = 'hour' then 2080 else 1 end) * (pay_max - pay_min) <= 50000
      or (case when pay_period = 'hour' then 2080 else 1 end) * pay_max > 200000
    )
  )
) not valid;

-- 3. keep the wording candidates were seeing when a live job is edited
create table if not exists public.job_versions (
  id        uuid primary key default gen_random_uuid(),
  job_id    uuid not null references public.jobs (id) on delete cascade,
  saved_at  timestamptz not null default now(),
  snapshot  jsonb not null
);
create index if not exists job_versions_job_idx on public.job_versions (job_id, saved_at desc);
alter table public.job_versions enable row level security;
revoke all on public.job_versions from anon, authenticated;

create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;
revoke execute on function public.keep_live_version() from public, anon, authenticated;

drop trigger if exists jobs_keep_live_version on public.jobs;
create trigger jobs_keep_live_version after update on public.jobs for each row execute function public.keep_live_version();

-- 4. the open jobs limit, with a lock so two posts at the same moment are counted one after the other
create or replace function public.limit_open_jobs()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.employer_id::text, 0));
  if (select count(*) from public.jobs where employer_id = new.employer_id and status in ('draft', 'in_review', 'live')) >= 10 then
    raise exception 'You can have up to 10 open jobs at a time. Close or delete one to add another.';
  end if;
  return new;
end;
$$;

-- 5. a record that an account was deleted, with no personal details
create table if not exists public.account_deletions (
  id                 uuid primary key default gen_random_uuid(),
  deleted_at         timestamptz not null default now(),
  account_role       text not null,
  jobs_count         integer not null default 0,
  applications_count integer not null default 0
);
alter table public.account_deletions enable row level security;
revoke all on public.account_deletions from anon, authenticated;

-- ======================================================================
-- 0020_job_runs_and_closing_soon.sql
-- ======================================================================
-- Email and operations fixes from the 30th October 2026 audit. Safe to run more than once.
--  1. job_runs: a lock so the daily job cannot run twice at once, and a record of when it last finished well
--     (the health check reads this, so a missed run shows up in the uptime monitor).
--  2. jobs.expiry_reminded_at: so the "your job closes in 3 days" email goes out once.

create table if not exists public.job_runs (
  name             text primary key,
  locked_until     timestamptz,
  last_started_at  timestamptz,
  last_finished_at timestamptz,
  last_ok_at       timestamptz,
  last_result      jsonb
);
alter table public.job_runs enable row level security;
revoke all on public.job_runs from anon, authenticated;

-- Returns true if this caller now holds the lock. A lock that was never released (a crash) frees itself after p_minutes.
create or replace function public.claim_job_run(p_name text, p_minutes integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed text;
begin
  insert into public.job_runs (name, locked_until, last_started_at)
  values (p_name, now() + make_interval(mins => p_minutes), now())
  on conflict (name) do update
    set locked_until = excluded.locked_until, last_started_at = excluded.last_started_at
    where public.job_runs.locked_until is null or public.job_runs.locked_until < now()
  returning name into claimed;
  return claimed is not null;
end;
$$;
revoke execute on function public.claim_job_run(text, integer) from public, anon, authenticated;
grant execute on function public.claim_job_run(text, integer) to service_role;

alter table public.jobs add column if not exists expiry_reminded_at timestamptz;

-- ======================================================================
-- 0021_signup_gate.sql
-- ======================================================================
-- Close sign up until launch, at the database, so it cannot be skipped by calling the sign up service directly.
-- Safe to run more than once.
--  * signup_gate: one row with `open`. While it is false, a new account can only be created with a one time ticket that the
--    website gives out (after checking an invitation code). Existing accounts are not affected.
--  * To open sign up at launch, run:  update public.signup_gate set open = true;
--  * Accounts created by hand in the Supabase dashboard are also refused while it is closed. Open the gate for a moment, or
--    use the invitation link on the site.

create table if not exists public.signup_gate (
  id         boolean primary key default true check (id),
  open       boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.signup_gate (id, open) values (true, false) on conflict (id) do nothing;
alter table public.signup_gate enable row level security;
revoke all on public.signup_gate from anon, authenticated;

create table if not exists public.signup_tickets (
  ticket     uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.signup_tickets enable row level security;
revoke all on public.signup_tickets from anon, authenticated;

-- The website asks for a ticket only after it has checked the invitation code. Tickets last 15 minutes and work once.
create or replace function public.issue_signup_ticket()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  t uuid;
begin
  delete from public.signup_tickets where created_at < now() - interval '15 minutes';
  insert into public.signup_tickets default values returning ticket into t;
  return t;
end;
$$;
revoke execute on function public.issue_signup_ticket() from public, anon, authenticated;
grant execute on function public.issue_signup_ticket() to service_role;

create or replace function public.gate_new_users()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  given text := nullif(new.raw_user_meta_data ->> 'signup_ticket', '');
  used  integer;
begin
  if exists (select 1 from public.signup_gate where open) then
    return new;
  end if;
  if given ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    delete from public.signup_tickets where ticket = given::uuid and created_at > now() - interval '15 minutes';
    get diagnostics used = row_count;
    if used = 1 then
      new.raw_user_meta_data := new.raw_user_meta_data - 'signup_ticket';
      return new;
    end if;
  end if;
  raise exception 'Sign ups are not open yet.';
end;
$$;
revoke execute on function public.gate_new_users() from public, anon, authenticated;

drop trigger if exists gate_new_users on auth.users;
create trigger gate_new_users before insert on auth.users for each row execute function public.gate_new_users();

-- ======================================================================
-- 0022_clinic_email_frequency.sql
-- ======================================================================
-- How often a clinic is emailed about new applicants. Safe to run more than once.
--  each      one email for every application (what happens today)
--  few_days  one summary email every 2 to 3 days (recommended)
--  weekly    one summary email a week
--  off       no emails, the clinic checks its dashboard

alter table public.employer_contacts add column if not exists notify_frequency text not null default 'each';
alter table public.employer_contacts add column if not exists last_digest_at timestamptz;

alter table public.employer_contacts drop constraint if exists employer_contacts_notify_frequency_check;
alter table public.employer_contacts add constraint employer_contacts_notify_frequency_check check (notify_frequency in ('each', 'few_days', 'weekly', 'off'));

-- Clinics that had already turned new applicant emails off stay off.
update public.employer_contacts set notify_frequency = 'off' where notify_new_applications = false and notify_frequency = 'each';

-- ======================================================================
-- 0023_found_listings.sql
-- ======================================================================
-- Found listings: jobs Kestrel lists from a clinic's own careers page (the seeding tool at /admin/found). Safe to run more than once.
--  1. page_reads: a record of every careers page the tool read (when, by whom, the address, what it found), so we can always
--     show where and when a listing was found. The page's wording is never stored. Only a set of numbers is kept, used to
--     check that our summary does not copy the clinic's wording, and the daily job clears it after 30 days.
--     Private: only the server can read or write it.
--  2. jobs.found_at and jobs.found_read_id: when, and from which reading, a found listing came.
--  3. A found listing may leave "existing vacancy" and "uses AI to screen" empty. The job page shows "Not stated by the clinic",
--     because Kestrel never states a fact the clinic has not. Posts written by clinics still need both answers (the website
--     checks this on every clinic post). Pay is still required for every live job, so only roles whose page shows pay are listed.
--  4. A found listing is live for 21 days at most.

-- 1. what the tool read
create table if not exists public.page_reads (
  id          uuid primary key default gen_random_uuid(),
  read_by     uuid references auth.users (id) on delete set null,
  url         text not null check (char_length(url) <= 600),
  final_url   text check (final_url is null or char_length(final_url) <= 600),
  page_title  text check (page_title is null or char_length(page_title) <= 200),
  outcome     text not null check (outcome in ('read', 'refused', 'failed')),
  reason      text check (reason is null or char_length(reason) <= 400),
  jobs_found  integer not null default 0,
  facts       jsonb,
  fingerprint integer[],
  read_at     timestamptz not null default now()
);
create index if not exists page_reads_by_idx on public.page_reads (read_by, read_at desc);
alter table public.page_reads enable row level security;
revoke all on public.page_reads from anon, authenticated;

-- 2. where a found listing came from
alter table public.jobs add column if not exists found_at timestamptz;
alter table public.jobs add column if not exists found_read_id uuid references public.page_reads (id) on delete set null;

-- 3. found listings may leave the 2 questions unanswered
alter table public.jobs drop constraint if exists jobs_complete_unless_draft;
alter table public.jobs add constraint jobs_complete_unless_draft check (
  status in ('draft', 'rejected')
  or (status = 'closed' and posted_at is not null)
  or (
    role_category is not null and employment_type is not null
    and province is not null and city is not null
    and pay_period is not null and pay_min is not null and pay_max is not null
    and pay_max >= pay_min
    and (is_seeded or (is_existing_vacancy is not null and uses_ai_screening is not null))
    and description is not null and char_length(description) >= 50
    and (apply_method = 'kestrel' or apply_url is not null)
    and (
      (case when pay_period = 'hour' then 2080 else 1 end) * (pay_max - pay_min) <= 50000
      or (case when pay_period = 'hour' then 2080 else 1 end) * pay_max > 200000
    )
  )
) not valid; -- "not valid": existing rows are not re-checked here, so this file can run again on a database that holds newer pay shapes (see 0034, 0035)

-- 4. 21 days at most. "not valid" leaves any older test rows alone, and still checks every new or changed row.
alter table public.jobs drop constraint if exists jobs_found_listing_21_days;
alter table public.jobs add constraint jobs_found_listing_21_days check (
  not is_seeded or posted_at is null or expires_at is null or expires_at <= posted_at + interval '21 days'
) not valid;

-- ======================================================================
-- 0024_sign_in_attempts.sql
-- ======================================================================
-- Sign in guard (audit R22). Counts failed sign in attempts per email and per visitor, so that after 5 failures in
-- 15 minutes the sign in form asks for the bot check. Only the website's server reads or writes this table.
-- The keys are one way scrambled (hashed) values, never a plain email address or visitor address.
-- Safe to run more than once.

create table if not exists public.sign_in_attempts (
  key                text primary key,
  failures           integer not null default 0,
  window_started_at  timestamptz not null default now()
);

alter table public.sign_in_attempts enable row level security;
revoke all on public.sign_in_attempts from anon, authenticated;
-- No policies on purpose: the browser can never read or change this table.

-- ======================================================================
-- 0025_clinic_leads.sql
-- ======================================================================
-- Clinic leads: clinics that appear to be hiring, found by the province search (Admin, Found listings). Safe to run more than once.
-- A lead is a note about a clinic, not a listing. Nothing here is public, and nothing is sent to anyone from it.
--  * One lead per clinic website. Saving again updates it.
--  * contact_email is only kept with the page it was published on (email_source_url) and the date, which is the record
--    CASL asks for before any outreach. Outreach stays off until the disclosure conversation has happened.
--  * Private: only the server can read or write it.

create table if not exists public.clinic_leads (
  id               uuid primary key default gen_random_uuid(),
  added_by         uuid references auth.users (id) on delete set null,
  clinic_name      text not null check (char_length(clinic_name) between 1 and 160),
  website          text not null check (char_length(website) <= 300),
  website_key      text not null check (char_length(website_key) between 3 and 253),
  city             text check (city is null or char_length(city) <= 80),
  province         text not null,
  practice_type    text check (practice_type is null or practice_type in ('independent', 'corporate', 'supplier')),
  careers_url      text check (careers_url is null or char_length(careers_url) <= 500),
  job_title        text check (job_title is null or char_length(job_title) <= 120),
  role_category    text check (role_category is null or char_length(role_category) <= 80),
  posted_text      text check (posted_text is null or char_length(posted_text) <= 60),
  pay_as_written   text check (pay_as_written is null or char_length(pay_as_written) <= 120),
  source_url       text check (source_url is null or char_length(source_url) <= 500),
  source_kind      text check (source_kind is null or source_kind in ('own_site', 'hiring_system', 'job_board')),
  contact_email    text check (contact_email is null or char_length(contact_email) <= 254),
  email_source_url text check (email_source_url is null or char_length(email_source_url) <= 500),
  email_found_at   timestamptz,
  note             text check (note is null or char_length(note) <= 300),
  status           text not null default 'new' check (status in ('new', 'listed', 'skipped')),
  found_at         timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- An email is never kept without where and when it was found.
  constraint clinic_leads_email_has_source check (contact_email is null or (email_source_url is not null and email_found_at is not null))
);
create unique index if not exists clinic_leads_website_idx on public.clinic_leads (website_key);
create index if not exists clinic_leads_province_idx on public.clinic_leads (province, found_at desc);
alter table public.clinic_leads enable row level security;
revoke all on public.clinic_leads from anon, authenticated;


-- ======================================================================
-- 0026_posted_by_admin.sql
-- ======================================================================
-- Jobs that an admin posted on a clinic's behalf (for example when a clinic is having trouble with the form).
-- Records who did it and when, so the record is clear. Safe to run more than once.

alter table public.jobs add column if not exists posted_by_admin_id uuid references auth.users (id) on delete set null;
alter table public.jobs add column if not exists posted_by_admin_at timestamptz;

-- ======================================================================
-- 0027_vision_therapist.sql
-- ======================================================================
-- Vision therapist as a role, everywhere a role is checked (jobs, candidate profiles, job alerts and job templates).
-- Safe to run more than once.

alter table public.jobs drop constraint if exists jobs_role_category_check;
alter table public.jobs add constraint jobs_role_category_check check (role_category in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception', 'Vision therapist',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

alter table public.candidate_profiles drop constraint if exists candidate_profiles_profession_check;
alter table public.candidate_profiles add constraint candidate_profiles_profession_check check (profession is null or profession in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception', 'Vision therapist',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

alter table public.job_alerts drop constraint if exists job_alerts_role_category_check;
alter table public.job_alerts add constraint job_alerts_role_category_check check (role_category is null or role_category in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception', 'Vision therapist',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

alter table public.job_templates drop constraint if exists job_templates_role_category_check;
alter table public.job_templates add constraint job_templates_role_category_check check (role_category is null or role_category in (
  'Optometrist', 'Optician', 'Optometric assistant or technician',
  'Practice or clinic manager', 'Patient care or reception', 'Vision therapist',
  'Sales or territory representative', 'Trainer or clinical educator',
  'Field service or equipment technician', 'Account or practice development manager'));

-- ======================================================================
-- 0028_job_extensions_and_outcomes.sql
-- ======================================================================
-- Clinics can extend a job by 30 days near the end of its run (or within 7 days of it ending), and tell us
-- how they filled a role when they close it. Both are written on the server after the clinic is checked,
-- so clinics are not given any new rights over these columns. Safe to run more than once.

alter table public.jobs add column if not exists extended_count integer not null default 0;
alter table public.jobs add column if not exists last_extended_at timestamptz;
alter table public.jobs add column if not exists filled_at timestamptz;
alter table public.jobs add column if not exists filled_via text;
alter table public.jobs add column if not exists filled_via_other text;

alter table public.jobs drop constraint if exists jobs_filled_via_check;
alter table public.jobs add constraint jobs_filled_via_check check (filled_via is null or filled_via in (
  'kestrel', 'indeed', 'linkedin', 'word_of_mouth', 'own_website', 'other'));

alter table public.jobs drop constraint if exists jobs_filled_via_other_length;
alter table public.jobs add constraint jobs_filled_via_other_length check (filled_via_other is null or char_length(filled_via_other) <= 200);

-- ======================================================================
-- 0029_outreach_sequence.sql
-- ======================================================================
-- The clinic outreach sequence: 4 emails over about 5 weeks to a clinic address found by the province search
-- (clinic_leads). Steve adds clinics in batches on the admin Outreach page, which is his approval of each send list.
-- The daily job sends what is due, only while ENABLE_OUTREACH is "yes". Private: only the server can read or write.
-- Safe to run more than once.

create table if not exists public.outreach_contacts (
  id            uuid primary key default gen_random_uuid(),
  lead_id       uuid references public.clinic_leads (id) on delete set null,
  email         text not null check (char_length(email) between 3 and 254), -- always lower case
  clinic_name   text not null check (char_length(clinic_name) between 1 and 160),
  -- The CASL record of implied consent: where the address was published and when we found it.
  email_source_url text not null check (char_length(email_source_url) <= 500),
  email_found_at   timestamptz not null,
  steps_sent    integer not null default 0 check (steps_sent between 0 and 4),
  status        text not null default 'active' check (status in ('active', 'stopped', 'finished')),
  stop_reason   text check (stop_reason is null or stop_reason in ('unsubscribed', 'replied', 'joined', 'claimed', 'bounced', 'manual')),
  next_due_at   timestamptz,
  last_sent_at  timestamptz,
  approved_by   uuid references auth.users (id) on delete set null,
  approved_at   timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists outreach_contacts_email_idx on public.outreach_contacts (email);
create index if not exists outreach_contacts_due_idx on public.outreach_contacts (status, next_due_at);
alter table public.outreach_contacts enable row level security;
revoke all on public.outreach_contacts from anon, authenticated;

-- One row per email sent, kept as the record of what went to whom and when.
create table if not exists public.outreach_sends (
  id          uuid primary key default gen_random_uuid(),
  contact_id  uuid not null references public.outreach_contacts (id) on delete cascade,
  step        integer not null check (step between 1 and 4),
  subject     text not null,
  sent_at     timestamptz not null default now()
);
create index if not exists outreach_sends_contact_idx on public.outreach_sends (contact_id, sent_at);
alter table public.outreach_sends enable row level security;
revoke all on public.outreach_sends from anon, authenticated;

-- ======================================================================
-- 0030_job_stats.sql
-- ======================================================================
-- Job views and apply clicks, counted per job per day (audit R17). The clinic dashboard shows these numbers.
-- No cookies, no visitor address and no account is stored: only a count. Only the website's server can add to a count,
-- through record_job_event, and only while the job is live. A clinic can read the counts for its own jobs, and an admin
-- can read all of them. Safe to run more than once.

create table if not exists public.job_daily_stats (
  job_id        uuid not null references public.jobs (id) on delete cascade,
  day           date not null,
  views         integer not null default 0 check (views >= 0),
  apply_clicks  integer not null default 0 check (apply_clicks >= 0),
  primary key (job_id, day)
);

alter table public.job_daily_stats enable row level security;
revoke all on public.job_daily_stats from anon, authenticated;
grant select on public.job_daily_stats to authenticated;

drop policy if exists "Clinics can read the numbers for their own jobs" on public.job_daily_stats;
create policy "Clinics can read the numbers for their own jobs"
  on public.job_daily_stats for select to authenticated
  using (exists (select 1 from public.jobs j where j.id = job_id and public.owns_employer(j.employer_id)));

drop policy if exists "Admins can read every job's numbers" on public.job_daily_stats;
create policy "Admins can read every job's numbers"
  on public.job_daily_stats for select to authenticated
  using (public.is_admin());

-- Adds 1 to today's count (Toronto time) for a live job. Anything else is quietly ignored.
create or replace function public.record_job_event(p_job_id uuid, p_kind text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_kind not in ('view', 'apply_click') then
    return;
  end if;
  if not exists (select 1 from public.jobs where id = p_job_id and status = 'live' and expires_at > now()) then
    return;
  end if;
  insert into public.job_daily_stats as s (job_id, day, views, apply_clicks)
  values (p_job_id, (now() at time zone 'America/Toronto')::date, case when p_kind = 'view' then 1 else 0 end, case when p_kind = 'apply_click' then 1 else 0 end)
  on conflict (job_id, day) do update
    set views = s.views + excluded.views, apply_clicks = s.apply_clicks + excluded.apply_clicks;
end;
$$;

revoke all on function public.record_job_event(uuid, text) from public, anon, authenticated;
grant execute on function public.record_job_event(uuid, text) to service_role;

-- ======================================================================
-- 0031_candidate_preferences.sql
-- ======================================================================
-- 0031: what a candidate is looking for, for the "Recommended for you" list on their home page.
-- The list is worked out by rules in the website code (no AI). These columns only hold the candidate's own choices, and row level security
-- keeps them private to the candidate (the existing candidate_profiles policies already cover new columns).
-- Safe to run more than once.

alter table public.candidate_profiles
  add column if not exists home_city            text check (home_city is null or char_length(home_city) <= 80),
  add column if not exists home_province        text check (home_province is null or char_length(home_province) <= 40),
  add column if not exists pref_radius_km       integer not null default 25 check (pref_radius_km in (10, 25, 50)),
  add column if not exists pref_provinces       text[] not null default '{}',
  add column if not exists pref_employment_types text[] not null default '{}',
  add column if not exists pref_other_roles     text[] not null default '{}',
  add column if not exists pref_min_pay         numeric(10, 2) check (pref_min_pay is null or pref_min_pay > 0),
  add column if not exists pref_pay_period      text check (pref_pay_period is null or pref_pay_period in ('hour', 'year')),
  add column if not exists pref_practice        text check (pref_practice is null or pref_practice in ('independent', 'corporate'));

-- Jobs a candidate has said they are not interested in, so they stop appearing in their recommendations.
create table if not exists public.candidate_job_hides (
  user_id    uuid not null references auth.users (id) on delete cascade,
  job_id     uuid not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

alter table public.candidate_job_hides enable row level security;

drop policy if exists "Candidates can read their own hidden jobs" on public.candidate_job_hides;
create policy "Candidates can read their own hidden jobs"
  on public.candidate_job_hides for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Candidates can hide a job for themselves" on public.candidate_job_hides;
create policy "Candidates can hide a job for themselves"
  on public.candidate_job_hides for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Candidates can bring back a hidden job" on public.candidate_job_hides;
create policy "Candidates can bring back a hidden job"
  on public.candidate_job_hides for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ======================================================================
-- 0032_waitlist_attribution.sql
-- ======================================================================
-- 0032: where a waitlist sign up came from (marketing audit item 2).
-- The first visit of the browser session is saved with the sign up: the link tags (utm_source, utm_medium, utm_campaign),
-- the website that sent the visitor, and the page they landed on. No query strings are kept, so nothing personal can be
-- saved by accident. Safe to run more than once. Run it on BOTH databases (live and demo).

alter table public.waitlist
  add column if not exists utm_source    text check (utm_source is null or char_length(utm_source) <= 60),
  add column if not exists utm_medium    text check (utm_medium is null or char_length(utm_medium) <= 60),
  add column if not exists utm_campaign  text check (utm_campaign is null or char_length(utm_campaign) <= 60),
  add column if not exists referrer_host text check (referrer_host is null or char_length(referrer_host) <= 100),
  add column if not exists landing_path  text check (landing_path is null or char_length(landing_path) <= 120);

-- ======================================================================
-- 0033_onboarding_emails.sql
-- ======================================================================
-- 0033: a record of which first week emails each account has been sent (marketing audit item 14), so none is sent twice.
-- Written only by the server with the service role key. Row level security is on with no public policies. Safe to run more than once.
-- Run it on BOTH databases (live and demo). The emails stay off until ENABLE_ONBOARDING_EMAILS is "yes" in Vercel.

create table if not exists public.onboarding_emails (
  user_id uuid not null references auth.users (id) on delete cascade,
  step    text not null check (char_length(step) <= 40),
  sent_at timestamptz not null default now(),
  primary key (user_id, step)
);

alter table public.onboarding_emails enable row level security;

-- ======================================================================
-- 0034_pay_basis_tags_headcount.sql
-- ======================================================================
-- 0034: Phase 2 of the Gemini intake plan.
--   1. More ways to state pay on a job: a daily rate, a daily minimum guarantee, a percentage of production, collections or billings,
--      and a daily minimum with a percentage together. A pay range is still required for every one of them. Pay stays public.
--   2. Software, equipment and specialty tags on a job (the allowed names are fixed in the website code, so adding one needs no migration).
--   3. Software skills on a candidate profile, private to the candidate.
--   4. The clinic's employee count band, stored in the private clinic contact table (readable only by that clinic and by Admin).
--   5. The missing permission for the "Recommended for you" preference columns added in 0031 (the profile form could not save them).
-- Existing jobs keep working unchanged: every new column is empty or false for them, and they already fit the plain money shape.
-- Safe to run more than once.

-- 1. Pay on a job -------------------------------------------------------------------------------------------------------------------------
alter table public.jobs drop constraint if exists jobs_pay_period_check;
alter table public.jobs add constraint jobs_pay_period_check check (pay_period is null or pay_period in ('year', 'hour', 'day'));

alter table public.jobs
  add column if not exists pay_is_minimum   boolean not null default false,
  add column if not exists pay_percent_min  numeric(5, 2),
  add column if not exists pay_percent_max  numeric(5, 2),
  add column if not exists pay_percent_of   text;

alter table public.jobs drop constraint if exists jobs_pay_percent_min_check;
alter table public.jobs add constraint jobs_pay_percent_min_check check (pay_percent_min is null or (pay_percent_min > 0 and pay_percent_min <= 100));
alter table public.jobs drop constraint if exists jobs_pay_percent_max_check;
alter table public.jobs add constraint jobs_pay_percent_max_check check (pay_percent_max is null or (pay_percent_max > 0 and pay_percent_max <= 100));
alter table public.jobs drop constraint if exists jobs_pay_percent_of_check;
alter table public.jobs add constraint jobs_pay_percent_of_check check (pay_percent_of is null or pay_percent_of in ('production', 'collections', 'billings')) not valid;

-- A daily minimum is always a daily amount.
alter table public.jobs drop constraint if exists jobs_pay_shape_check;
alter table public.jobs add constraint jobs_pay_shape_check check (not pay_is_minimum or pay_period = 'day') not valid;

-- 2. Tags on a job ------------------------------------------------------------------------------------------------------------------------
create or replace function public.tags_ok(tags text[])
returns boolean
language sql
immutable
as $$
  select tags is not null and coalesce(cardinality(tags), 0) <= 12 and not exists (select 1 from unnest(tags) t where t is null or char_length(t) > 40);
$$;

alter table public.jobs
  add column if not exists tags_software    text[] not null default '{}',
  add column if not exists tags_equipment   text[] not null default '{}',
  add column if not exists tags_specialties text[] not null default '{}';
alter table public.jobs drop constraint if exists jobs_tags_check;
alter table public.jobs add constraint jobs_tags_check check (public.tags_ok(tags_software) and public.tags_ok(tags_equipment) and public.tags_ok(tags_specialties));

-- 3. The rule for a job that is past the draft stage. Kept from 0023 (found listings may leave the 2 questions empty; a closed job that
-- was once live stays valid), with the pay part widened:
--   money range:    pay_period year, hour or day; highest at least lowest; year up to $50,000 wide (hour converted to a year) unless the top is
--                   over $200,000; day up to $200 wide. Only a daily minimum may also carry a percentage.
--   percentage only: no money, a percentage range at most 10 points wide.
-- A percentage range, when there is one, is at most 10 points wide and names what it is of.
alter table public.jobs drop constraint if exists jobs_complete_unless_draft;
alter table public.jobs add constraint jobs_complete_unless_draft check (
  status in ('draft', 'rejected')
  or (status = 'closed' and posted_at is not null)
  or (
    role_category is not null and employment_type is not null
    and province is not null and city is not null
    and (is_seeded or (is_existing_vacancy is not null and uses_ai_screening is not null))
    and description is not null and char_length(description) >= 50
    and (apply_method = 'kestrel' or apply_url is not null)
    and (
      (
        pay_period in ('year', 'hour', 'day') and pay_min is not null and pay_max is not null and pay_max >= pay_min
        and (pay_percent_min is null or pay_is_minimum)
        and (
          case pay_period
            when 'day' then pay_max - pay_min <= 200
            when 'hour' then 2080 * (pay_max - pay_min) <= 50000 or 2080 * pay_max > 200000
            else pay_max - pay_min <= 50000 or pay_max > 200000
          end
        )
      )
      or (
        pay_period is null and pay_min is null and pay_max is null and not pay_is_minimum
        and pay_percent_min is not null
      )
    )
    and (
      (pay_percent_min is null and pay_percent_max is null and pay_percent_of is null)
      or (pay_percent_min is not null and pay_percent_max is not null and pay_percent_of is not null
          and pay_percent_max >= pay_percent_min and pay_percent_max - pay_percent_min <= 10)
    )
  )
) not valid; -- "not valid": a database that already has migration 0035 holds pay shapes this older rule does not know, and 0035 sets the final rule

-- 4. Who may read and write the new job columns (a column missing from these lists silently fails to save).
grant select (pay_is_minimum, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties) on public.jobs to anon;
grant insert (pay_is_minimum, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties) on public.jobs to authenticated;
grant update (pay_is_minimum, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties) on public.jobs to authenticated;

-- 5. Templates carry the same pay and tags.
alter table public.job_templates drop constraint if exists job_templates_pay_period_check;
alter table public.job_templates add constraint job_templates_pay_period_check check (pay_period is null or pay_period in ('year', 'hour', 'day'));
alter table public.job_templates
  add column if not exists pay_is_minimum   boolean not null default false,
  add column if not exists pay_percent_min  numeric(5, 2) check (pay_percent_min is null or (pay_percent_min > 0 and pay_percent_min <= 100)),
  add column if not exists pay_percent_max  numeric(5, 2) check (pay_percent_max is null or (pay_percent_max > 0 and pay_percent_max <= 100)),
  add column if not exists pay_percent_of   text check (pay_percent_of is null or pay_percent_of in ('production', 'collections', 'billings')),
  add column if not exists tags_software    text[] not null default '{}',
  add column if not exists tags_equipment   text[] not null default '{}',
  add column if not exists tags_specialties text[] not null default '{}';
alter table public.job_templates drop constraint if exists job_templates_tags_check;
alter table public.job_templates add constraint job_templates_tags_check check (public.tags_ok(tags_software) and public.tags_ok(tags_equipment) and public.tags_ok(tags_specialties));
grant insert (pay_is_minimum, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties) on public.job_templates to authenticated;
grant update (pay_is_minimum, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties) on public.job_templates to authenticated;

-- 6. The copy kept when a live job is edited now includes the new fields.
create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'pay_is_minimum', old.pay_is_minimum, 'pay_percent_min', old.pay_percent_min, 'pay_percent_max', old.pay_percent_max,
      'pay_percent_of', old.pay_percent_of, 'tags_software', old.tags_software, 'tags_equipment', old.tags_equipment,
      'tags_specialties', old.tags_specialties,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;
revoke execute on function public.keep_live_version() from public, anon, authenticated;

-- 7. Employee count band: private to the clinic and Admin (the contact table has owner only rules and no public access).
alter table public.employer_contacts add column if not exists employee_band text;
alter table public.employer_contacts drop constraint if exists employer_contacts_employee_band_check;
alter table public.employer_contacts add constraint employer_contacts_employee_band_check check (employee_band is null or employee_band in ('1_9', '10_24', '25_99', '100_plus'));

-- 8. Candidate software skills (private to the candidate) and the permission for the "Recommended for you" preference columns from 0031.
alter table public.candidate_profiles add column if not exists software_skills text[] not null default '{}';
alter table public.candidate_profiles drop constraint if exists candidate_profiles_software_skills_check;
alter table public.candidate_profiles add constraint candidate_profiles_software_skills_check check (public.tags_ok(software_skills));
grant insert (software_skills, home_city, home_province, pref_radius_km, pref_provinces, pref_employment_types, pref_other_roles, pref_min_pay, pref_pay_period, pref_practice)
  on public.candidate_profiles to authenticated;
grant update (software_skills, home_city, home_province, pref_radius_km, pref_provinces, pref_employment_types, pref_other_roles, pref_min_pay, pref_pay_period, pref_practice)
  on public.candidate_profiles to authenticated;

-- ======================================================================
-- 0035_pay_both_parts.sql
-- ======================================================================
-- 0035: pay can now be dollars, a percentage, or both (Steve, 9th November 2026), for every unit.
--   * a percentage can sit alongside a yearly, hourly or daily amount ("$90,000 a year, plus 10% of production")
--   * "exam fees" joins production, collections and billings as what a percentage is of
--   * a daily rate can carry the days worked a week, used only for a labelled yearly estimate
--   * "guaranteed minimum" can apply to any dollar unit, not only a day
-- At least one part must be filled in on a post past the draft stage. Existing jobs are untouched and still valid.
-- Safe to run more than once.

alter table public.jobs add column if not exists pay_days_per_week smallint;
alter table public.jobs drop constraint if exists jobs_pay_days_per_week_check;
alter table public.jobs add constraint jobs_pay_days_per_week_check check (pay_days_per_week is null or pay_days_per_week between 1 and 7);

alter table public.jobs drop constraint if exists jobs_pay_percent_of_check;
alter table public.jobs add constraint jobs_pay_percent_of_check check (pay_percent_of is null or pay_percent_of in ('production', 'collections', 'billings', 'exam_fees'));

-- A guaranteed minimum needs dollar amounts (the unit may now be a year, an hour or a day).
alter table public.jobs drop constraint if exists jobs_pay_shape_check;
alter table public.jobs add constraint jobs_pay_shape_check check (not pay_is_minimum or pay_period is not null);

-- The rule for a job past the draft stage: same as 0034 except for the pay part, which is now
--   dollars (year, hour or day; width rules as before) and/or a percentage (at most 10 points wide, and says what it is of),
--   at least one of the two, and no half filled part.
alter table public.jobs drop constraint if exists jobs_complete_unless_draft;
alter table public.jobs add constraint jobs_complete_unless_draft check (
  status in ('draft', 'rejected')
  or (status = 'closed' and posted_at is not null)
  or (
    role_category is not null and employment_type is not null
    and province is not null and city is not null
    and (is_seeded or (is_existing_vacancy is not null and uses_ai_screening is not null))
    and description is not null and char_length(description) >= 50
    and (apply_method = 'kestrel' or apply_url is not null)
    and (
      (
        pay_period in ('year', 'hour', 'day') and pay_min is not null and pay_max is not null and pay_max >= pay_min
        and (
          case pay_period
            when 'day' then pay_max - pay_min <= 200
            when 'hour' then 2080 * (pay_max - pay_min) <= 50000 or 2080 * pay_max > 200000
            else pay_max - pay_min <= 50000 or pay_max > 200000
          end
        )
      )
      or (pay_period is null and pay_min is null and pay_max is null and not pay_is_minimum)
    )
    and (
      (pay_percent_min is not null and pay_percent_max is not null and pay_percent_of is not null
        and pay_percent_max >= pay_percent_min and pay_percent_max - pay_percent_min <= 10)
      or (pay_percent_min is null and pay_percent_max is null and pay_percent_of is null)
    )
    and (pay_period is not null or pay_percent_min is not null)
  )
);

grant select (pay_days_per_week) on public.jobs to anon;
grant insert (pay_days_per_week) on public.jobs to authenticated;
grant update (pay_days_per_week) on public.jobs to authenticated;

-- Templates carry the same.
alter table public.job_templates add column if not exists pay_days_per_week smallint;
alter table public.job_templates drop constraint if exists job_templates_pay_days_per_week_check;
alter table public.job_templates add constraint job_templates_pay_days_per_week_check check (pay_days_per_week is null or pay_days_per_week between 1 and 7);
alter table public.job_templates drop constraint if exists job_templates_pay_percent_of_check;
alter table public.job_templates add constraint job_templates_pay_percent_of_check check (pay_percent_of is null or pay_percent_of in ('production', 'collections', 'billings', 'exam_fees'));
grant insert (pay_days_per_week) on public.job_templates to authenticated;
grant update (pay_days_per_week) on public.job_templates to authenticated;

-- The copy kept when a live job is edited includes the days a week.
create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'pay_is_minimum', old.pay_is_minimum, 'pay_days_per_week', old.pay_days_per_week,
      'pay_percent_min', old.pay_percent_min, 'pay_percent_max', old.pay_percent_max,
      'pay_percent_of', old.pay_percent_of, 'tags_software', old.tags_software, 'tags_equipment', old.tags_equipment,
      'tags_specialties', old.tags_specialties,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;
revoke execute on function public.keep_live_version() from public, anon, authenticated;

-- ======================================================================
-- 0036_hired.sql
-- ======================================================================
-- 0036: "Hired" (Steve, 10th November 2026).
--   * A clinic that fills a job through Kestrel can say which applicant it hired. That application moves to a new final step, "hired", and the
--     candidate is told. The job remembers which application it was, so Kestrel can count hires made through the site.
--   * Nothing else changes. Existing applications and jobs are untouched and still valid.
-- Safe to run more than once.

alter table public.applications drop constraint if exists applications_status_check;
alter table public.applications add constraint applications_status_check check (status in (
  'applied', 'viewed', 'shortlisted', 'interview', 'offer', 'hired',
  'not_selected', 'role_filled', 'kept', 'no_update', 'withdrawn'));

-- Set by the website's server when the clinic names the person it hired. Clinics cannot write it themselves (there is no column
-- permission for it), and if the application is ever deleted the job simply forgets it.
alter table public.jobs add column if not exists filled_application_id uuid references public.applications (id) on delete set null;

-- ======================================================================
-- 0037_candidate_first_step.sql
-- ======================================================================
-- 0037: the first step after a candidate signs in for the first time (Steve, 12th November 2026).
--   * career_stage: an optional, private answer to "where are you in eye care". Plain facts only: working in eye care now, studying or
--     training for eye care, or not working in eye care yet. It is never shown to a clinic, never used to rank or filter jobs, and never
--     a gate. Whether a clinic may ever see it is a question for the lawyer (it could hint at protected grounds).
--   * start_seen_at: when the candidate was shown the first step page (they answered it or chose Skip), so they are only sent there once.
-- Nothing else changes. Existing profiles are untouched: career_stage stays empty. A candidate who already has a role is never sent to the first
-- step page. One with no role yet is sent there once. Until this SQL has been run the site simply skips the page. Safe to run more than once.

alter table public.candidate_profiles
  add column if not exists career_stage  text check (career_stage is null or career_stage in ('working', 'studying', 'not_yet')),
  add column if not exists start_seen_at timestamptz;

-- The candidate saves these through their own sign in, so they need permission on the new columns, as for the other profile columns.
grant insert (career_stage, start_seen_at) on public.candidate_profiles to authenticated;
grant update (career_stage, start_seen_at) on public.candidate_profiles to authenticated;

-- ======================================================================
-- 0038_notifications.sql
-- ======================================================================
-- 0038: the in account inbox (Steve, 12th November 2026).
--   * notifications: a short message to one person about something that happened on their account, for example an application moved to a new
--     step, a new applicant, or a job approved. One way only: Kestrel tells people things, and nobody replies to anybody in it.
--   * Only the website's server writes them (there is no insert permission for signed in people). A person can read their own, and can set
--     read_at on their own (to mark them read). Nobody can read anyone else's.
--   * Nothing else changes. Safe to run more than once.

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (char_length(kind) <= 40),
  title      text not null check (char_length(title) <= 160),
  body       text check (body is null or char_length(body) <= 500),
  href       text check (href is null or (href like '/%' and char_length(href) <= 200)),
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "People can read their own notifications" on public.notifications;
create policy "People can read their own notifications"
  on public.notifications for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "People can mark their own notifications read" on public.notifications;
create policy "People can mark their own notifications read"
  on public.notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ======================================================================
-- 0039_name_changes.sql
-- ======================================================================
-- 0039: the hold on changing your name (Steve, 12th November 2026).
--   * name_changed_at: when a person last changed their name. Every change, including the first, starts a 30 day hold before the
--     next one. Only the website's server writes it (there is no permission for signed in people to change it), so nobody can clear their own hold.
--   * To unlock someone early (a typo, a legal name change) after they write to hello@, run in the Supabase SQL editor:
--       update public.profiles set name_changed_at = null where id = (select id from auth.users where email = 'their@email.ca');
-- Nothing else changes, and nobody's name is changed. Safe to run more than once.

alter table public.profiles add column if not exists name_changed_at timestamptz;

-- ======================================================================
-- 0040_database_keeps_promises.sql
-- ======================================================================
-- 0040: the database keeps the promises the website makes (audit part 1, Phase D, 12th November 2026).
-- Each part below closes 1 finding from docs/audit/AUDIT-2026-11-PART1.md. Nobody's data is changed or removed.
-- Safe to run more than once. The access tests for every part are in scripts/dev/rls-tests.sql.

-- ---------------------------------------------------------------- P1-16: the name hold cannot be skipped
-- Signed in people could change their own first_name, last_name and full_name directly, which skipped the 30 day hold (migration 0039).
-- The website now saves a name with the server's key, after checking the hold (lib/name-change.ts), so the permission is taken away.
-- Before this is run the website already saves names through the server, so nothing changes for anyone on the day it is run.
revoke update on public.profiles from authenticated;
revoke update (first_name, last_name, full_name) on public.profiles from authenticated;

-- ---------------------------------------------------------------- P1-28: no Quebec job in review or live
-- Kestrel is in English for now, so the website refuses a job in Quebec (Steve, 6th November 2026). A job sent straight to the database API
-- skipped that. This rule refuses a Quebec job that is in review or live. Drafts, and jobs that are rejected, closed or expired, are left
-- alone, so a Quebec job that somehow exists already can still be closed or run out. "not valid" means rows already in the table are not
-- checked today (the check at the end of the combined file counts them, and it should say 0).
alter table public.jobs drop constraint if exists jobs_not_quebec_once_sent;
alter table public.jobs add constraint jobs_not_quebec_once_sent check (
  status not in ('in_review', 'live') or province is null or lower(btrim(province)) not in ('quebec', 'québec', 'qc')
) not valid;

-- ---------------------------------------------------------------- P1-44: percentages and daily rates are for optometrist roles
-- The website's form only lets an optometrist role give pay as a percentage or a daily rate (Steve, 9th November 2026, lib/job-pay.ts).
-- The database accepted both for any role. This rule holds the same line for a job that is in review or live. Drafts are left alone so a
-- clinic can save a half finished job and fix it. "not valid": rows already in the table are not checked today (the check at the end counts them).
alter table public.jobs drop constraint if exists jobs_optometrist_only_pay;
alter table public.jobs add constraint jobs_optometrist_only_pay check (
  status not in ('in_review', 'live')
  or coalesce(role_category = 'Optometrist', false)
  or ((pay_period is null or pay_period <> all (array['day'])) and pay_percent_min is null and pay_percent_max is null)
) not valid;

-- ---------------------------------------------------------------- P1-41: a sign in gives no wider view of other people's jobs and clinics
-- Visitors read live jobs and their clinics through a short list of public columns (migrations 0005, 0013, 0034, 0035). Signed in people were
-- covered by the same 2 "anyone can read" rules but hold table wide read permission (clinics need it for their own jobs), so any signed in
-- person could read every column of every live job and of every clinic with a live job: the review note, who posted it, who was hired,
-- and the clinic owner's account id.
-- From here the 2 "anyone can read" rules are for visitors only. A signed in person reads jobs and clinics through their own sign in only as
-- the owner or as an admin (those rules are unchanged). The website already shows live jobs to everyone, signed in or not, through the
-- visitor's key and the public column list (lib/public-jobs.ts), so no page changes.
drop policy if exists "Anyone can read live jobs" on public.jobs;
create policy "Anyone can read live jobs"
  on public.jobs for select to anon
  using (status = 'live' and expires_at > now());

drop policy if exists "Anyone can read clinics that have live jobs" on public.employers;
create policy "Anyone can read clinics that have live jobs"
  on public.employers for select to anon
  using (status = 'active' and public.employer_has_live_job(id));

-- ---------------------------------------------------------------- P1-42: no leftover default permissions
-- Supabase gives visitors and signed in people every permission on a new table unless a migration takes them away. These 4 tables never had
-- them taken away. Row level security already blocked reading and changing rows, but it does not cover emptying a table (truncate).
-- Take everything away, then give back only what the website uses, as migration 0038 does for the inbox.
--   waitlist and onboarding_emails: only the website's server touches them.
--   candidate_job_hides: a candidate reads, adds and removes their own (the rules from migration 0031 limit it to their own rows).
--   profiles: a person reads their own row. Every change is made by the website's server (names since P1-16 above).
revoke all on public.waitlist, public.onboarding_emails, public.candidate_job_hides, public.profiles from anon, authenticated;
grant select, delete on public.candidate_job_hides to authenticated;
grant insert (user_id, job_id) on public.candidate_job_hides to authenticated;
grant select on public.profiles to authenticated;

-- ---------------------------------------------------------------- P1-15: the shortlist stays private from the candidate
-- A clinic's shortlist is its own working list, and the website shows a shortlisted candidate "Viewed". But a candidate could read their own
-- row in applications, and the history in application_events, straight from the database, and see "shortlisted" there.
-- Design chosen by Steve (12th November 2026): the database hands a candidate a masked copy.
--   * my_applications(): the signed in candidate's own applications, with a shortlist shown as "viewed", no clinic message on it, and the
--     time of the last change set back to when it was viewed, so nothing gives the shortlist away.
--   * my_application_events(application): the history of one of their own applications, without the shortlist step.
--   * Candidates can no longer read applications or application_events directly. Clinics read them exactly as before.
-- Nothing is moved or changed in either table. The website tries these first and falls back to the old read on a database without them.
create or replace function public.my_applications()
returns table (
  id uuid, job_id uuid, status text, cover_letter text, keep_details boolean, job_title text, clinic_name text, job_location text,
  cv_filename text, clinic_message text, viewed_at timestamptz, status_changed_at timestamptz, created_at timestamptz, applicant jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select a.id, a.job_id,
         case when a.status = 'shortlisted' then 'viewed' else a.status end,
         a.cover_letter, a.keep_details, a.job_title, a.clinic_name, a.job_location, a.cv_filename,
         case when a.status = 'shortlisted' then null else a.clinic_message end,
         a.viewed_at,
         case when a.status = 'shortlisted' then coalesce(a.viewed_at, a.created_at) else a.status_changed_at end,
         a.created_at, a.applicant
  from public.applications a
  where a.candidate_id = (select auth.uid());
$$;

create or replace function public.my_application_events(application uuid)
returns table (application_id uuid, status text, note text, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select e.application_id, e.status, e.note, e.created_at
  from public.application_events e
  join public.applications a on a.id = e.application_id
  where e.application_id = application
    and a.candidate_id = (select auth.uid())
    and e.status <> 'shortlisted';
$$;

revoke all on function public.my_applications() from public, anon;
revoke all on function public.my_application_events(uuid) from public, anon;
grant execute on function public.my_applications() to authenticated;
grant execute on function public.my_application_events(uuid) to authenticated;

drop policy if exists "Candidates can read their own applications" on public.applications;

drop policy if exists "People can read the history of applications they can see" on public.application_events;
drop policy if exists "Clinics can read the history of applications to their jobs" on public.application_events;
create policy "Clinics can read the history of applications to their jobs"
  on public.application_events for select to authenticated
  using (public.owns_application_job(application_id));

-- ======================================================================
-- 0041_signup_ticket_always.sql
-- ======================================================================
-- 0041: every sign up made with an email address needs Kestrel's ticket, even once sign up is open (audit P1-03, Phase E, 12th November 2026).
-- Anyone can send a sign up straight to Supabase with the public browser key. Kestrel's website only issues a one time ticket after the
-- bot check, the "I agree to the terms" tick and, for a clinic, the invitation code. Before this, the ticket was only needed while the
-- gate was closed, so the day it opened a script could skip all 3. Now:
--   * a sign up with an email address (or any kind other than Google) needs a ticket, whether the gate is open or closed;
--   * a Google sign up needs no ticket once the gate is open, but any role it sends is removed, so the person lands on the welcome page,
--     which asks for the terms and, for a clinic, the invitation code (lib/auth-actions.ts, chooseAccountType);
--   * while the gate is closed, nothing gets in without a ticket, as before.
-- Adding a user by hand in Supabase's dashboard is refused too: make accounts through the website. To add one by SQL, include
-- 'signup_ticket', public.issue_signup_ticket() in raw_user_meta_data (supabase/demo/seed.sql does this).
-- Nobody's account is changed. Safe to run more than once. The access tests are in scripts/dev/rls-tests.sql (P1-03).

create or replace function public.gate_new_users()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  given    text := nullif(new.raw_user_meta_data ->> 'signup_ticket', '');
  provider text := coalesce(nullif(new.raw_app_meta_data ->> 'provider', ''), 'email');
  used     integer := 0;
begin
  if given ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    delete from public.signup_tickets where ticket = given::uuid and created_at > now() - interval '15 minutes';
    get diagnostics used = row_count;
  end if;
  if used = 1 then
    new.raw_user_meta_data := new.raw_user_meta_data - 'signup_ticket';
    return new;
  end if;
  if not exists (select 1 from public.signup_gate where open) then
    raise exception 'Sign ups are not open yet.';
  end if;
  if provider = 'google' then
    -- No ticket, so nothing the sign up says about itself is trusted: the person chooses on the welcome page.
    new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb) - 'role' - 'signup_ticket' - 'terms_version' - 'marketing_consent' - 'marketing_consent_text';
    return new;
  end if;
  raise exception 'Please sign up on the Kestrel website.';
end;
$$;
revoke execute on function public.gate_new_users() from public, anon, authenticated;

drop trigger if exists gate_new_users on auth.users;
create trigger gate_new_users before insert on auth.users for each row execute function public.gate_new_users();

-- ======================================================================
-- 0042_email_send_counts.sql
-- ======================================================================
-- 0042: 1 count of the emails Kestrel's website sends each day (audit P1-24, Phase E, 12th November 2026).
-- Every email the website sends goes through 1 place (lib/email.ts), which adds 1 here after a send. The daily job reads today's count
-- first, so it only uses what button presses (a clinic declining 100 applicants, new applications) have left of DAILY_EMAIL_BUDGET.
-- When the day's total reaches 80% of that budget, Steve is emailed once that day. Days run on Toronto time.
-- Supabase's own sign up and password emails do not pass through the website, so they are not counted here.
-- Only the website's server key can read or add to it. Nobody's data is changed. Safe to run more than once.

create table if not exists public.email_send_counts (
  day       date primary key,
  sent      integer not null default 0 check (sent >= 0),
  warned_at timestamptz
);
alter table public.email_send_counts enable row level security;
revoke all on public.email_send_counts from public, anon, authenticated;

-- Adds 1 to today's count and returns the new total, and whether this send is the one that should warn Steve (true once a day, the
-- first time the total reaches 80% of the budget given, rounded up). Both happen in 1 step, so 2 sends at once cannot both warn.
create or replace function public.count_email_send(budget integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'America/Toronto')::date;
  total integer;
  warn  boolean := false;
  limit_at integer := greatest(1, ceil(greatest(budget, 0) * 0.8)::integer);
begin
  insert into public.email_send_counts (day, sent) values (today, 1)
  on conflict (day) do update set sent = public.email_send_counts.sent + 1
  returning sent into total;
  if total >= limit_at then
    update public.email_send_counts set warned_at = now() where day = today and warned_at is null;
    warn := found;
  end if;
  return jsonb_build_object('sent', total, 'warn', warn);
end;
$$;
revoke execute on function public.count_email_send(integer) from public, anon, authenticated;
grant execute on function public.count_email_send(integer) to service_role;

-- Old days are not needed for long: anything older than 90 days is removed each time this file is run.
delete from public.email_send_counts where day < (now() at time zone 'America/Toronto')::date - 90;

-- ======================================================================
-- 0043_expected_earnings_no_career_stage.sql
-- ======================================================================
-- 0043: expected earnings beside percentage pay, and the career stage question removed (Steve, 12th November 2026). Safe to run twice.
--
-- 1. An optometrist job paid only by a percentage (of production, collections, billings or exam fees) now also gives the clinic's own
--    estimate of what the role earns, in dollars, by the day or the year, shown as the clinic's estimate. It answers the question of whether
--    a percentage alone meets the Ontario and British Columbia pay rules by always giving a dollar range. It is the clinic's figure, never
--    pay from another job board. The website checks it (lib/job-pay.ts) and the admin review is the backstop, so there is no new rule on
--    jobs already live.
-- 2. "Where are you in eye care" is no longer asked. Answers already saved are cleared, and a candidate can no longer write the column.
--    The column itself is removed in a later tidy up.

alter table public.jobs
  add column if not exists pay_expected_min    numeric(10, 2) check (pay_expected_min is null or pay_expected_min > 0),
  add column if not exists pay_expected_max    numeric(10, 2) check (pay_expected_max is null or pay_expected_max > 0),
  add column if not exists pay_expected_period text check (pay_expected_period is null or pay_expected_period in ('day', 'year'));

alter table public.jobs drop constraint if exists jobs_expected_earnings_shape;
alter table public.jobs add constraint jobs_expected_earnings_shape check (
  (pay_expected_min is null and pay_expected_max is null and pay_expected_period is null)
  or (pay_expected_min is not null and pay_expected_max is not null and pay_expected_period is not null and pay_expected_max >= pay_expected_min)
);

-- Who may read and write them (a column missing from these lists silently fails to save).
grant select (pay_expected_min, pay_expected_max, pay_expected_period) on public.jobs to anon;
grant insert (pay_expected_min, pay_expected_max, pay_expected_period) on public.jobs to authenticated;
grant update (pay_expected_min, pay_expected_max, pay_expected_period) on public.jobs to authenticated;

-- The copy kept when a live job is edited includes them.
create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'pay_is_minimum', old.pay_is_minimum, 'pay_days_per_week', old.pay_days_per_week,
      'pay_percent_min', old.pay_percent_min, 'pay_percent_max', old.pay_percent_max,
      'pay_percent_of', old.pay_percent_of,
      'pay_expected_min', old.pay_expected_min, 'pay_expected_max', old.pay_expected_max, 'pay_expected_period', old.pay_expected_period,
      'tags_software', old.tags_software, 'tags_equipment', old.tags_equipment,
      'tags_specialties', old.tags_specialties,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;
revoke execute on function public.keep_live_version() from public, anon, authenticated;

-- The career stage answer: cleared, and no longer writable by a signed in person.
update public.candidate_profiles set career_stage = null where career_stage is not null;
revoke insert (career_stage), update (career_stage) on public.candidate_profiles from authenticated;

-- ======================================================================
-- 0044_keep_applications_when_clinic_leaves.sql
-- ======================================================================
-- 0044: a candidate keeps their own record of an application when the clinic deletes its account or the job (post audit review X-01,
-- the paralegal's first point; Steve, 13th November 2026). Safe to run twice.
--
-- Before: deleting a clinic's account deleted its jobs, and with them every application to those jobs, so they vanished from the
-- candidates' lists too.
-- From here, when a job is deleted (on its own, or because the clinic's account is deleted):
--   * each application to it is kept, with its own copy of the job title, clinic name and place, and is no longer linked to a job, so the
--     clinic cannot see it any more;
--   * clinic_left_at records when, for the 2 year retention period (lib/retention.ts deletes it 2 years later);
--   * the clinic's private note on it is deleted (it belonged to the clinic);
--   * a line "clinic left" is added to its history, and a candidate whose application was still open gets an inbox message.
-- A candidate who deletes their own account still deletes their applications, as before.

alter table public.applications alter column job_id drop not null;
alter table public.applications drop constraint if exists applications_job_id_fkey;
alter table public.applications add constraint applications_job_id_fkey foreign key (job_id) references public.jobs (id) on delete set null;
alter table public.applications add column if not exists clinic_left_at timestamptz;

create or replace function public.keep_applications_when_job_goes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.application_notes n using public.applications a where n.application_id = a.id and a.job_id = old.id;
  insert into public.application_events (application_id, status, note)
    select a.id, 'clinic_left', null from public.applications a where a.job_id = old.id and a.clinic_left_at is null;
  insert into public.notifications (user_id, kind, title, body, href)
    select a.candidate_id, 'clinic_left',
           left(a.clinic_name || ' has left Kestrel', 160),
           left('Your application for ' || a.job_title || ' is kept in My applications, marked closed. The clinic can no longer see it.', 500),
           '/candidate/applications/' || a.id
    from public.applications a
    where a.job_id = old.id and a.clinic_left_at is null and a.status not in ('withdrawn', 'not_selected', 'role_filled', 'no_update');
  update public.applications set clinic_left_at = now(), updated_at = now() where job_id = old.id and clinic_left_at is null;
  return old;
end;
$$;
revoke execute on function public.keep_applications_when_job_goes() from public, anon, authenticated;

drop trigger if exists jobs_keep_applications on public.jobs;
create trigger jobs_keep_applications before delete on public.jobs for each row execute function public.keep_applications_when_job_goes();

-- ======================================================================
-- 0045_clinic_team_members.sql
-- ======================================================================
-- 0045: team members for a clinic, their invitations, and a record of changes Kestrel's admin makes for a clinic (Steve, 14th November
-- 2026; design in docs/plans/locations-and-team-design.md). Safe to run twice.
--
-- Before: 1 sign in owned 1 clinic, and every clinic rule asked "does this person own this clinic?".
-- From here a clinic can have up to 5 people, counting the owner. The owner invites the others at 1 of 2 levels:
--   * edit: post and change jobs, see applicants and their resumes, and move them along;
--   * view: read jobs and applicants, and add private notes (the website passes those notes to the owner). No changes.
-- The owner alone changes the clinic profile, the private alert address and the team.
-- Only the owner and the people the owner invites can see a clinic's applicants. Kestrel's admin is not given access by this.

-- ---------------------------------------------------------------- the team
create table if not exists public.employer_members (
  employer_id uuid not null references public.employers (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  level       text not null check (level in ('edit', 'view')),
  added_by    uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  primary key (employer_id, user_id)
);
-- For now a person belongs to 1 clinic (several locations come later, with migration 0046).
create unique index if not exists employer_members_one_clinic_idx on public.employer_members (user_id);

-- Invitations. The code itself is never stored, only a fingerprint of it (sha256), so reading this table does not give anyone a way in.
-- A code works once, only for the email address it was sent to, until it runs out (14 days).
create table if not exists public.employer_invites (
  id           uuid primary key default gen_random_uuid(),
  employer_id  uuid not null references public.employers (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 120),
  email        text not null check (char_length(email) between 3 and 254 and email = lower(email)),
  level        text not null check (level in ('edit', 'view')),
  code_hash    text not null unique check (char_length(code_hash) = 64),
  invited_by   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  accepted_at  timestamptz,
  accepted_by  uuid references auth.users (id) on delete set null,
  cancelled_at timestamptz
);
create index if not exists employer_invites_employer_idx on public.employer_invites (employer_id);

-- What Kestrel's admin changed for a clinic, when, and why (Admin, Clinics). Kept so a clinic can always be told what was done.
create table if not exists public.admin_actions (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid references auth.users (id) on delete set null,
  employer_id uuid references public.employers (id) on delete set null,
  action      text not null check (char_length(action) between 1 and 60),
  detail      text check (detail is null or char_length(detail) <= 1000),
  reason      text check (reason is null or char_length(reason) <= 500),
  created_at  timestamptz not null default now()
);
create index if not exists admin_actions_employer_idx on public.admin_actions (employer_id, created_at desc);

alter table public.employer_members enable row level security;
alter table public.employer_invites enable row level security;
alter table public.admin_actions enable row level security;

-- Invitations and the admin record are handled only by the website's server. Nobody reads or changes them with their own sign in.
revoke all on public.employer_invites, public.admin_actions from anon, authenticated;
-- A clinic's people can see who is on their team. Adding and removing people is done by the website's server, after checking that the
-- person asking is the owner.
revoke all on public.employer_members from anon, authenticated;
grant select on public.employer_members to authenticated;

-- ---------------------------------------------------------------- who may do what
-- 'owner', 'edit', 'view', or null when the signed in person has nothing to do with the clinic.
create or replace function public.employer_level(emp uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when exists (select 1 from public.employers where id = emp and owner_id = (select auth.uid())) then 'owner'
    else (select m.level from public.employer_members m where m.employer_id = emp and m.user_id = (select auth.uid()))
  end;
$$;

create or replace function public.can_edit_employer(emp uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.employer_level(emp) in ('owner', 'edit'), false);
$$;

create or replace function public.can_view_employer(emp uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.employer_level(emp) is not null;
$$;

-- These 2 decide who can read a job's applications, their history and the clinic's notes on them. They now include the whole team.
create or replace function public.owns_job(job uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.jobs j where j.id = job and public.can_view_employer(j.employer_id));
$$;

create or replace function public.owns_application_job(app uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.id = app and public.can_view_employer(j.employer_id)
  );
$$;

revoke execute on function public.employer_level(uuid) from public, anon;
revoke execute on function public.can_edit_employer(uuid) from public, anon;
revoke execute on function public.can_view_employer(uuid) from public, anon;
grant execute on function public.employer_level(uuid) to authenticated;
grant execute on function public.can_edit_employer(uuid) to authenticated;
grant execute on function public.can_view_employer(uuid) to authenticated;

-- At most 5 people a clinic (the owner and 4 more), and someone who owns a clinic cannot also join another one.
create or replace function public.limit_employer_members()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.employer_members where employer_id = new.employer_id) >= 4 then
    raise exception 'A clinic can have up to 5 people on Kestrel, including the owner.';
  end if;
  if exists (select 1 from public.employers where owner_id = new.user_id) then
    raise exception 'This person already has their own clinic on Kestrel.';
  end if;
  return new;
end;
$$;
revoke execute on function public.limit_employer_members() from public, anon, authenticated;
drop trigger if exists employer_members_limit on public.employer_members;
create trigger employer_members_limit before insert on public.employer_members for each row execute function public.limit_employer_members();

-- A team member cannot also own a clinic (claiming a listing or creating a profile), the other half of the rule above.
create or replace function public.owner_not_a_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_id is not null and exists (select 1 from public.employer_members where user_id = new.owner_id) then
    raise exception 'This person is on another clinic''s team, so they cannot own a clinic as well.';
  end if;
  return new;
end;
$$;
revoke execute on function public.owner_not_a_member() from public, anon, authenticated;
drop trigger if exists employers_owner_not_a_member on public.employers;
create trigger employers_owner_not_a_member before insert or update of owner_id on public.employers for each row execute function public.owner_not_a_member();

-- ---------------------------------------------------------------- the rules, now for the team
drop policy if exists "People can see their own clinic's team" on public.employer_members;
create policy "People can see their own clinic's team"
  on public.employer_members for select to authenticated
  using (public.can_view_employer(employer_id));

-- The owner's own rules on employers are unchanged (only the owner can change the profile). The team can read it.
drop policy if exists "Team members can read their clinic" on public.employers;
create policy "Team members can read their clinic"
  on public.employers for select to authenticated
  using (public.can_view_employer(id));

-- employer_contacts (the private alert address) stays owner only: its rules still use owns_employer, which is unchanged.

drop policy if exists "Clinics can read their own jobs" on public.jobs;
create policy "Clinics can read their own jobs"
  on public.jobs for select to authenticated
  using (public.can_view_employer(employer_id));

drop policy if exists "Clinics can add jobs" on public.jobs;
create policy "Clinics can add jobs"
  on public.jobs for insert to authenticated
  with check (public.can_edit_employer(employer_id) and status in ('draft', 'in_review'));

drop policy if exists "Clinics can edit their own jobs" on public.jobs;
create policy "Clinics can edit their own jobs"
  on public.jobs for update to authenticated
  using (public.can_edit_employer(employer_id))
  with check (public.can_edit_employer(employer_id));

drop policy if exists "Clinics can delete their drafts" on public.jobs;
create policy "Clinics can delete their drafts"
  on public.jobs for delete to authenticated
  using (
    public.can_edit_employer(employer_id)
    and status in ('draft', 'rejected')
    and posted_at is null
    and not public.job_has_applications(id)
  );

drop policy if exists "Clinics can read their templates" on public.job_templates;
create policy "Clinics can read their templates" on public.job_templates for select to authenticated using (public.can_edit_employer(employer_id));
drop policy if exists "Clinics can add templates" on public.job_templates;
create policy "Clinics can add templates" on public.job_templates for insert to authenticated with check (public.can_edit_employer(employer_id));
drop policy if exists "Clinics can change their templates" on public.job_templates;
create policy "Clinics can change their templates" on public.job_templates for update to authenticated using (public.can_edit_employer(employer_id)) with check (public.can_edit_employer(employer_id));
drop policy if exists "Clinics can delete their templates" on public.job_templates;
create policy "Clinics can delete their templates" on public.job_templates for delete to authenticated using (public.can_edit_employer(employer_id));

drop policy if exists "Clinics can read the numbers for their own jobs" on public.job_daily_stats;
create policy "Clinics can read the numbers for their own jobs"
  on public.job_daily_stats for select to authenticated
  using (exists (select 1 from public.jobs j where j.id = job_id and public.can_view_employer(j.employer_id)));

-- ======================================================================
-- 0046_help_requests_and_feedback.sql
-- ======================================================================
-- 0046: help requests and feedback (Steve, 14th November 2026). Safe to run twice.
--
-- * A clinic that is stuck asks Kestrel for help from its account: it picks a reason, writes a short explanation, and ticks a box that lets
--   Kestrel's team see and change its clinic account (profile, team, invitations, jobs and how many people applied, never resumes, cover
--   letters or private notes) for 7 days, or until the request is closed. Admin, Clinics only works for a clinic with such a request open.
-- * Anyone signed in can send feedback: a bug, an idea for a feature, or something else.
-- Both are emailed to Kestrel's support address and kept here. Read and written only by the website's server.

create table if not exists public.support_requests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references auth.users (id) on delete set null,
  employer_id    uuid references public.employers (id) on delete set null,
  kind           text not null check (kind in ('help', 'bug', 'idea', 'other')),
  reason         text check (reason is null or char_length(reason) <= 60),
  message        text not null check (char_length(message) between 5 and 2000),
  page           text check (page is null or char_length(page) <= 200),
  access_until   timestamptz, -- set only when a clinic ticked the box allowing Kestrel into its account
  access_text    text check (access_text is null or char_length(access_text) <= 600), -- the exact words they agreed to
  status         text not null default 'open' check (status in ('open', 'done')),
  created_at     timestamptz not null default now(),
  closed_at      timestamptz,
  closed_by      uuid references auth.users (id) on delete set null,
  constraint support_access_only_for_help check (access_until is null or (kind = 'help' and employer_id is not null and access_text is not null))
);
create index if not exists support_requests_open_idx on public.support_requests (status, created_at desc);
create index if not exists support_requests_employer_idx on public.support_requests (employer_id, created_at desc);

alter table public.support_requests enable row level security;
revoke all on public.support_requests from anon, authenticated;

-- ======================================================================
-- 0047_clinic_locations.sql
-- ======================================================================
-- 0047: several locations under 1 owner (Steve, 14th November 2026; phase B of docs/plans/locations-and-team-design.md). Safe to run twice.
--
-- Each location is its own clinic row (its own name, town, public page, jobs and team), and 1 person can now own several. Team members are
-- invited to the locations the owner ticks, and someone can be on more than 1 location's team. Nothing about access changes: every rule
-- still asks about 1 location at a time (can_view_employer, can_edit_employer, migration 0045).

-- 1 person, several locations.
drop index if exists public.employers_owner_idx;
create index if not exists employers_owner_lookup_idx on public.employers (owner_id);

-- A person can be on several locations' teams.
drop index if exists public.employer_members_one_clinic_idx;
create index if not exists employer_members_user_idx on public.employer_members (user_id);

-- An invitation can cover several of the owner's locations at once (the first is employer_id).
alter table public.employer_invites add column if not exists also_employer_ids uuid[] not null default '{}';

-- Up to 5 people a location, and nobody is a team member of a location they own. Owning another location, or another clinic, is fine now.
create or replace function public.limit_employer_members()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.employer_members where employer_id = new.employer_id) >= 4 then
    raise exception 'A clinic can have up to 5 people on Kestrel, including the owner.';
  end if;
  if exists (select 1 from public.employers where id = new.employer_id and owner_id = new.user_id) then
    raise exception 'This person already owns this clinic.';
  end if;
  return new;
end;
$$;

create or replace function public.owner_not_a_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_id is not null and exists (select 1 from public.employer_members where employer_id = new.id and user_id = new.owner_id) then
    raise exception 'This person is on this clinic''s team, so they cannot also own it.';
  end if;
  return new;
end;
$$;

-- At most 25 locations an owner (a larger group asks Kestrel).
create or replace function public.limit_locations()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_id is not null and (select count(*) from public.employers where owner_id = new.owner_id) >= 25 then
    raise exception 'An account can hold up to 25 locations. Please email support@eyecarejobs.ca to add more.';
  end if;
  return new;
end;
$$;
revoke execute on function public.limit_locations() from public, anon, authenticated;
drop trigger if exists employers_limit_locations on public.employers;
create trigger employers_limit_locations before insert on public.employers for each row execute function public.limit_locations();

-- ======================================================================
-- 0048_job_payments.sql
-- ======================================================================
-- 0048: job payments (Steve, 14th November 2026; step 3 of docs/plans/stripe-plan.md). Safe to run twice.
--
-- When a clinic sends a job for review (after the free launch) it saves a card with Stripe. Nothing is charged then. The card is charged
-- when Kestrel approves the job, for the price of the role. 1 row here follows each job through that: awaiting_card, card_saved, charged,
-- or failed (the card was refused at approval), cancelled (the job was not approved, so nothing was charged) or free_launch (no card).
--
-- Only the website's server writes to these tables. A clinic can read the status of its own payments, never the Stripe ids.
-- Rows are kept when a job or clinic is deleted, because Kestrel must keep its sales records for tax, so the job and the clinic are
-- linked loosely and their names are copied in.

create table if not exists public.job_payments (
  id                          uuid primary key default gen_random_uuid(),
  job_id                      uuid references public.jobs (id) on delete set null,
  employer_id                 uuid references public.employers (id) on delete set null,
  job_title                   text not null,
  clinic_name                 text not null,
  band                        text not null check (band in ('support', 'opticians', 'optometrists')),
  amount_cents                integer not null check (amount_cents >= 0),
  currency                    text not null default 'cad' check (currency = 'cad'),
  status                      text not null check (status in ('awaiting_card', 'card_saved', 'charged', 'failed', 'cancelled', 'free_launch')),
  stripe_checkout_session_id  text unique,
  stripe_payment_method_id    text,
  stripe_payment_intent_id    text,
  failure_message             text,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now(),
  charged_at                  timestamptz
);

-- A job can have only 1 payment in play at a time, so the card cannot be charged twice for the same job.
create unique index if not exists job_payments_one_active_idx
  on public.job_payments (job_id)
  where status in ('awaiting_card', 'card_saved', 'charged', 'free_launch');
create index if not exists job_payments_employer_idx on public.job_payments (employer_id, created_at desc);

alter table public.job_payments enable row level security;
drop policy if exists "Clinics can read the status of their own payments" on public.job_payments;
create policy "Clinics can read the status of their own payments"
  on public.job_payments for select
  to authenticated
  using (public.can_view_employer(employer_id));

-- Everything is closed to visitors and to signed in people except reading these columns, which hold no Stripe ids.
revoke all on public.job_payments from anon, authenticated;
grant select (id, job_id, employer_id, job_title, clinic_name, band, amount_cents, currency, status, created_at, charged_at)
  on public.job_payments to authenticated;

-- Which Stripe customer is a clinic, so the same clinic is not made a new customer for every post. For the server only.
create table if not exists public.employer_billing (
  employer_id         uuid primary key references public.employers (id) on delete cascade,
  stripe_customer_id  text not null unique,
  created_at          timestamptz not null default now()
);
alter table public.employer_billing enable row level security;
revoke all on public.employer_billing from anon, authenticated;

-- ======================================================================
-- 0049_job_activity.sql
-- ======================================================================
-- 0049: a notes log for each job (Steve, 14th November 2026). Safe to run twice.
--
-- 1 row for each thing that happens to a job: sent for review, card saved, approved, charged, card refused and why, card updated, went live,
-- sent back. Kestrel's admin reads it in a drop down under the job. It is for the website's server only: clinics and candidates never read
-- it with their own sign in, and nothing here holds a card number or a Stripe key. The log goes when its job is deleted.

create table if not exists public.job_activity (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid not null references public.jobs (id) on delete cascade,
  actor       text not null default 'system' check (actor in ('system', 'admin', 'clinic')),
  text        text not null,
  detail      text,
  created_at  timestamptz not null default now()
);
create index if not exists job_activity_job_idx on public.job_activity (job_id, created_at);

alter table public.job_activity enable row level security;
revoke all on public.job_activity from anon, authenticated;

-- ======================================================================
-- 0050_invoice_links.sql
-- ======================================================================
-- 0050: invoices and receipts (Steve, 14th November 2026; item 13 of the Next tasks). Safe to run twice.
--
-- When a job is approved the saved card is now charged through a Stripe invoice, which has its own number, a web page and a PDF (and carries HST
-- once Stripe Tax is on). These columns keep the invoice for each payment. A clinic can read the number and the 2 links for its own payments,
-- so it can open or download a receipt again; the Stripe invoice id stays for the website's server only.

alter table public.job_payments
  add column if not exists stripe_invoice_id text,
  add column if not exists invoice_number text,
  add column if not exists invoice_url text,
  add column if not exists invoice_pdf_url text;

grant select (invoice_number, invoice_url, invoice_pdf_url) on public.job_payments to authenticated;

-- ======================================================================
-- 0051_location_passes.sql
-- ======================================================================
-- 0051: passes (Steve, 14th November 2026; step 4 of docs/plans/stripe-plan.md). Safe to run twice.
--
-- A pass belongs to 1 clinic location (migration 0047: 1 pass, 1 location). While it is active, a job for a role it covers goes straight to
-- review with no card page, and nothing is charged for it at approval. A clinic reads the plan, status and renewal date of its own pass,
-- never the Stripe ids. Only the website's server writes here (the Stripe webhook and the return page keep it in step with Stripe).

create table if not exists public.location_passes (
  id                          uuid primary key default gen_random_uuid(),
  employer_id                 uuid not null references public.employers (id) on delete cascade,
  plan                        text not null check (plan in ('clinic_pass', 'clinic_pass_plus')),
  billing_interval            text not null default 'month' check (billing_interval in ('month', 'year')),
  status                      text not null check (status in ('incomplete', 'active', 'past_due', 'canceled')),
  stripe_checkout_session_id  text unique,
  stripe_subscription_id      text unique,
  stripe_payment_method_id    text,
  current_period_end          timestamptz,
  cancel_at_period_end        boolean not null default false,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now(),
  canceled_at                 timestamptz
);

-- A location has only 1 pass that is live or overdue. An abandoned checkout (incomplete) never blocks a new one.
create unique index if not exists location_passes_one_live_idx on public.location_passes (employer_id) where status in ('active', 'past_due');
create index if not exists location_passes_employer_idx on public.location_passes (employer_id, created_at desc);

alter table public.location_passes enable row level security;
drop policy if exists "Clinics can read their own pass" on public.location_passes;
create policy "Clinics can read their own pass"
  on public.location_passes for select
  to authenticated
  using (public.can_view_employer(employer_id));

revoke all on public.location_passes from anon, authenticated;
grant select (id, employer_id, plan, billing_interval, status, current_period_end, cancel_at_period_end, created_at, canceled_at)
  on public.location_passes to authenticated;

-- A job covered by a pass leaves a payment record too (for the sales page and the Billing page), at no charge.
alter table public.job_payments drop constraint if exists job_payments_status_check;
alter table public.job_payments
  add constraint job_payments_status_check
  check (status in ('awaiting_card', 'card_saved', 'charged', 'failed', 'cancelled', 'free_launch', 'covered_by_pass'));

drop index if exists public.job_payments_one_active_idx;
create unique index if not exists job_payments_one_active_idx
  on public.job_payments (job_id)
  where status in ('awaiting_card', 'card_saved', 'charged', 'free_launch', 'covered_by_pass');

-- ======================================================================
-- 0052_founding_clinics.sql
-- ======================================================================
-- 0052: Founding clinics (Steve, 14th November 2026; step 5 of docs/plans/stripe-plan.md). Safe to run twice.
--
-- The first 50 clinic locations to have a job approved during the free launch are Founding clinics, in the order of that first approved job. Each
-- location counts once. A Founding clinic gets a mark on its public clinic page for good, and the founding price lock if it takes a pass while the
-- launch offer is open. Only the website's server reads and writes the list: the mark on the public page is added by the server, so visitors get
-- no access to this table.

create table if not exists public.founding_clinics (
  employer_id      uuid primary key references public.employers (id) on delete cascade,
  founding_number  integer not null unique check (founding_number between 1 and 50),
  claimed_at       timestamptz not null default now(),
  welcome_sent_at  timestamptz
);
alter table public.founding_clinics enable row level security;
revoke all on public.founding_clinics from anon, authenticated;

-- Takes the next place for a location, or returns the one it already has, or null when all places are taken. Two clinics approved at the same moment
-- cannot take the same number: the lock makes them queue. For the server only.
create or replace function public.claim_founding_place(emp uuid, max_places integer default 50)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  existing integer;
  taken integer;
  nxt integer;
begin
  perform pg_advisory_xact_lock(520052);
  select founding_number into existing from public.founding_clinics where employer_id = emp;
  if existing is not null then
    return existing;
  end if;
  select count(*) into taken from public.founding_clinics;
  if taken >= max_places then
    return null;
  end if;
  select coalesce(max(founding_number), 0) + 1 into nxt from public.founding_clinics;
  if nxt > max_places then
    return null;
  end if;
  insert into public.founding_clinics (employer_id, founding_number) values (emp, nxt);
  return nxt;
end;
$$;
revoke execute on function public.claim_founding_place(uuid, integer) from public, anon, authenticated;

-- Clinics that already have an approved job take their places now, in the order of their first approved job. Suppliers and manufacturers are not clinics.
do $$
declare
  r record;
begin
  for r in
    select e.id
    from public.employers e
    join public.jobs j on j.employer_id = e.id
    where j.posted_at is not null and e.practice_type in ('independent', 'corporate')
    group by e.id
    order by min(j.posted_at)
    limit 50
  loop
    perform public.claim_founding_place(r.id, 50);
  end loop;
end $$;

-- What a founding pass remembers: that it is a founding pass, until when its price is locked, the Stripe schedule that moves it to the price in force,
-- and which of the 2 emails about it have been sent. A clinic can read whether it is founding and the lock date for its own pass.
alter table public.location_passes
  add column if not exists founding boolean not null default false,
  add column if not exists price_locked_until timestamptz,
  add column if not exists stripe_schedule_id text,
  add column if not exists thanks_sent_at timestamptz,
  add column if not exists reminder_sent_at timestamptz;
grant select (founding, price_locked_until) on public.location_passes to authenticated;

-- ======================================================================
-- 0054_social_links.sql
-- ======================================================================
-- 0054: optional social links (Steve, 15th November 2026). Safe to run twice.
--
-- A clinic or company can add its Instagram, Facebook and LinkedIn page, shown as small icons on its public page. A candidate can add their
-- LinkedIn profile, which goes to a clinic only with an application (it is saved with the application, like the phone number).
-- The website checks every address (lib/social-links.ts: https only, on the platform's own website). The database only limits the length.

alter table public.employers add column if not exists social_instagram text;
alter table public.employers add column if not exists social_facebook text;
alter table public.employers add column if not exists social_linkedin text;

alter table public.employers drop constraint if exists employers_social_length;
alter table public.employers add constraint employers_social_length check (
  char_length(coalesce(social_instagram, '')) <= 200 and char_length(coalesce(social_facebook, '')) <= 200 and char_length(coalesce(social_linkedin, '')) <= 200
);

-- Public columns: visitors see the links on a clinic's page. Only the clinic's own people change them (the row rules already decide who).
grant select (social_instagram, social_facebook, social_linkedin) on public.employers to anon;
grant insert (social_instagram, social_facebook, social_linkedin) on public.employers to authenticated;
grant update (social_instagram, social_facebook, social_linkedin) on public.employers to authenticated;

-- A candidate's LinkedIn profile. Private: not readable by visitors, and a clinic gets it only inside an application the candidate sends.
alter table public.candidate_profiles add column if not exists linkedin_url text;

alter table public.candidate_profiles drop constraint if exists candidate_profiles_linkedin_length;
alter table public.candidate_profiles add constraint candidate_profiles_linkedin_length check (linkedin_url is null or char_length(linkedin_url) <= 200);

grant insert (linkedin_url) on public.candidate_profiles to authenticated;
grant update (linkedin_url) on public.candidate_profiles to authenticated;

-- ======================================================================
-- CHECK: after everything above has run, this lists every part of the
-- database Kestrel needs. Every row should say OK.
-- ======================================================================
-- 0053_job_headline.sql
-- ======================================================================
-- 0053: an optional one line headline on a job (Steve, 14th November 2026; plan in CLAUDE.md, next tasks item 12). Safe to run twice.
--
-- The job title is set from the role, the type of work, a level and a specialty, so every post reads the same way. The headline is the clinic's own
-- voice, up to 70 characters, shown under the title on the job card and page and in the review queue. It is never part of the title sent to Google.
-- The website checks it (lib/jobs.ts: no Canadian experience, no web address, no dollar amount) and the admin review is the backstop.

alter table public.jobs add column if not exists headline text;

alter table public.jobs drop constraint if exists jobs_headline_length;
alter table public.jobs add constraint jobs_headline_length check (headline is null or char_length(headline) <= 70);

-- Who may read and write it (a column missing from these lists silently fails to save).
grant select (headline) on public.jobs to anon;
grant insert (headline) on public.jobs to authenticated;
grant update (headline) on public.jobs to authenticated;

-- The copy kept when a live job is edited includes it, so the review queue can show what changed.
create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'headline', old.headline, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'pay_is_minimum', old.pay_is_minimum, 'pay_days_per_week', old.pay_days_per_week,
      'pay_percent_min', old.pay_percent_min, 'pay_percent_max', old.pay_percent_max,
      'pay_percent_of', old.pay_percent_of,
      'pay_expected_min', old.pay_expected_min, 'pay_expected_max', old.pay_expected_max, 'pay_expected_period', old.pay_expected_period,
      'tags_software', old.tags_software, 'tags_equipment', old.tags_equipment,
      'tags_specialties', old.tags_specialties,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;


-- ======================================================================
-- 0055_employer_interest.sql
-- ======================================================================
-- 0055: "Tell us you would like to work for them" (Steve, 19th November 2026). Safe to run twice.
--
-- A candidate who looks for a clinic or company that is not on Kestrel yet can say they would like to work for it. Kestrel keeps the clinic's
-- name, town and website (if the candidate knows it), with who asked, so Admin can see how many people are asking about each. Nothing is sent
-- to the clinic now. When clinic outreach is switched on, a clinic that is asked about can be sent 1 short email to its published business
-- address, with no candidate's name or details in it. Only the website's server reads and writes this table (visitors and signed in people
-- have no access), and the candidate's own rows are in their data download and are deleted with their account.

create table if not exists public.employer_interest (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  candidate_id  uuid not null references auth.users (id) on delete cascade,
  clinic_name   text not null check (char_length(clinic_name) between 2 and 120),
  town          text check (town is null or char_length(town) <= 80),
  province      text check (province is null or char_length(province) <= 40),
  website       text check (website is null or char_length(website) <= 200),
  name_key      text not null check (char_length(name_key) <= 220),
  unique (candidate_id, name_key)
);
create index if not exists employer_interest_name_key_idx on public.employer_interest (name_key);
alter table public.employer_interest enable row level security;
revoke all on public.employer_interest from anon, authenticated;


-- ======================================================================
-- 0056_licence_numbers.sql
-- ======================================================================
-- 0056: registration number on a candidate's profile (Steve, 19th November 2026; plan in docs/plans/licence-numbers.md). Safe to run twice.
--
-- An optometrist or optician can give the number their college issued them, the province, and (opticians) whether they are registered for
-- eyeglasses, contact lenses or both. It is entered by the candidate and is not checked by Kestrel. It is private: visitors cannot read it,
-- and a clinic gets it only inside an application the candidate sends (it is saved with the application, like the phone number). The number
-- is text, so a leading zero is kept. The website checks the shape (lib/licence.ts); the database limits the length.

alter table public.candidate_profiles add column if not exists licence_province text;
alter table public.candidate_profiles add column if not exists licence_number text;
alter table public.candidate_profiles add column if not exists licence_does text[] not null default '{}';
alter table public.candidate_profiles add column if not exists licence_not_yet boolean not null default false;

alter table public.candidate_profiles drop constraint if exists candidate_profiles_licence_length;
alter table public.candidate_profiles add constraint candidate_profiles_licence_length check (
  char_length(coalesce(licence_province, '')) <= 40 and char_length(coalesce(licence_number, '')) <= 20
);

grant insert (licence_province, licence_number, licence_does, licence_not_yet) on public.candidate_profiles to authenticated;
grant update (licence_province, licence_number, licence_does, licence_not_yet) on public.candidate_profiles to authenticated;


-- ======================================================================
-- 0057_employer_follows.sql
-- ======================================================================
-- 0057: follow a clinic or company (Steve, 19th November 2026). Safe to run twice.
--
-- A candidate can follow a clinic or supplier that has a public page on Kestrel, and gets an email when it posts a new job (in the same daily
-- email as their job alerts, never more than 1 email a day). `last_sent_at` starts when they follow, so they hear only about jobs posted after
-- that. Only the website's server reads and writes this table: visitors, other candidates and the clinics themselves have no access, so a
-- clinic cannot see who follows it. Follows go when the candidate's account or the clinic is deleted, and are in the candidate's data download.

create table if not exists public.employer_follows (
  user_id      uuid not null references auth.users (id) on delete cascade,
  employer_id  uuid not null references public.employers (id) on delete cascade,
  created_at   timestamptz not null default now(),
  last_sent_at timestamptz not null default now(),
  primary key (user_id, employer_id)
);
create index if not exists employer_follows_employer_idx on public.employer_follows (employer_id);
create index if not exists employer_follows_due_idx on public.employer_follows (last_sent_at);
alter table public.employer_follows enable row level security;
revoke all on public.employer_follows from anon, authenticated;


-- ======================================================================
-- 0058_interest_notified.sql
-- ======================================================================
-- 0058: remember who has been told that a clinic they asked about has joined (Steve, 19th November 2026). Safe to run twice.
--
-- The "tell us you would like to work for them" form (0055) promises "if they join Kestrel we will let you know". When a clinic or company gets a
-- public page, the daily job finds the people who asked about it, tells them once, and records it here so nobody is told twice. Still readable
-- and writable only by the website's server (0055 gave visitors and signed in people no access, and nothing here changes that).

alter table public.employer_interest add column if not exists notified_at timestamptz;
alter table public.employer_interest add column if not exists notified_employer_id uuid references public.employers (id) on delete set null;
create index if not exists employer_interest_waiting_idx on public.employer_interest (created_at) where notified_at is null;


-- ======================================================================
-- 0059_saved_jobs.sql
-- ======================================================================
-- 0059: saved jobs (Steve, 19th November 2026). Safe to run twice.
--
-- A candidate can save a job to apply for later. Only the website's server reads and writes this table: visitors, other candidates and
-- clinics have no access, so a clinic never sees who saved its job. A saved job goes when the candidate's account or the job is deleted, and
-- the list is in the candidate's data download. `reminded_at` records that the candidate was reminded the job is about to close, so it is
-- done once.

create table if not exists public.saved_jobs (
  user_id     uuid not null references auth.users (id) on delete cascade,
  job_id      uuid not null references public.jobs (id) on delete cascade,
  created_at  timestamptz not null default now(),
  reminded_at timestamptz,
  primary key (user_id, job_id)
);
create index if not exists saved_jobs_job_idx on public.saved_jobs (job_id);
-- Safe to run again after an earlier version of this migration.
alter table public.saved_jobs add column if not exists reminded_at timestamptz;
alter table public.saved_jobs enable row level security;
revoke all on public.saved_jobs from anon, authenticated;


-- ======================================================================
-- 0060_canada_only_places.sql
-- ======================================================================
-- 0060: Canada only places (Steve, 20th November 2026, built 28th November 2026). Safe to run twice.
--
-- Kestrel is Canada only for now. The website already checks that a job's province and a clinic's province are 1 of the 13 provinces and
-- territories, but the database stored the province as free text, and a clinic's own sign in can write to those columns. A job or clinic sent
-- straight to the database API could carry a province such as "Texas" and only the review queue would catch it. These rules make the
-- database refuse it, for drafts and live jobs alike.
--
-- Quebec stays a valid province: a clinic or company in Quebec can keep a profile, and the Quebec JOB rule (0040) is a separate rule.
-- A job's province may be empty (an early draft), a clinic's may not.
--
-- "not valid" means the rows already in the table are left alone and only new and changed rows are checked, so this cannot fail on
-- today's data. To see whether any existing row falls outside the list (it should be none), run the 2 selects at the bottom.

alter table public.jobs drop constraint if exists jobs_province_canada;
alter table public.jobs add constraint jobs_province_canada check (
  province is null or province in (
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon')
) not valid;

alter table public.employers drop constraint if exists employers_province_canada;
alter table public.employers add constraint employers_province_canada check (
  province in (
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon')
) not valid;

-- Optional check, not part of the migration: rows that already sit outside the list. Both should return 0.
--   select count(*) from public.jobs where province is not null and province not in ('Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon');
--   select count(*) from public.employers where province not in ('Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon');

-- ======================================================================
-- 0061_renewed_jobs_and_free_repost.sql
-- ======================================================================
-- 0061: renewed jobs go back to the top, and a free second chance (Steve, 20th November 2026). Safe to run twice.
-- (0060 is the Canada only province rule.)
--
-- 1. `sort_at` is the date the Newest list sorts on: the later of when a job went live and when it was last extended, so every
--    extension moves the job back to the top. It is worked out by the database from the 2 dates already there, so no code has to
--    keep it in step. The Google JobPosting date and the alert emails still use `posted_at`, which never moves.
-- 2. `free_repost_of` marks a job that is the one free second chance for an older job that ran 3 months with no hire marked through
--    Kestrel. Only the website's server can set it (no grant to a clinic's own sign in), and a unique index means an older job can
--    have 1 such copy, so a clinic cannot claim it twice.

alter table public.jobs add column if not exists sort_at timestamptz generated always as (greatest(posted_at, last_extended_at)) stored;
create index if not exists jobs_sort_at_idx on public.jobs (sort_at desc) where status = 'live';
grant select (sort_at) on public.jobs to anon;
grant select (sort_at) on public.jobs to authenticated;

alter table public.jobs add column if not exists free_repost_of uuid references public.jobs (id) on delete set null;
create unique index if not exists jobs_one_free_repost on public.jobs (free_repost_of) where free_repost_of is not null;
revoke select (free_repost_of) on public.jobs from anon;

-- ======================================================================
-- 0062_public_page_addresses.sql
-- ======================================================================
-- 0062: a clinic's public page address is saved, not worked out each time (Steve, 20th November 2026, built 28th November 2026). Safe to run twice.
--
-- Until now the address of a clinic's page (/clinics/name-town) was worked out from the name and town of every clinic, so when a second clinic
-- with the same name and town signed up, the first clinic's address gained a code on the end and its links and Google's record of the page broke.
-- `public_slug` holds the address, saved the first time the page is published and never changed again by the website.
--
-- Only the website's server can WRITE it: it is not granted to a clinic's own sign in, so a clinic cannot pick its address. Visitors cannot read
-- it either (the address is public on the page itself, but the column is not offered to the visitor key). A clinic can read its own row.
-- The first time the website runs after this SQL, it saves the address every live page has TODAY, so no existing address changes.
-- Two clinics can never hold the same address (the unique index), and an address is lowercase letters and numbers joined by single hyphens.

alter table public.employers add column if not exists public_slug text;

alter table public.employers drop constraint if exists employers_public_slug_format;
alter table public.employers add constraint employers_public_slug_format check (
  public_slug is null or (public_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(public_slug) <= 200)
);

create unique index if not exists employers_public_slug_key on public.employers (public_slug) where public_slug is not null;

-- ======================================================================
-- 0063_clinic_listing_record.sql
-- ======================================================================
-- 0063: each clinic keeps its own record of how many jobs it has listed and when it last listed one (Steve, 20th November 2026, CLAUDE.md
-- item 26b, built 28th November 2026). Safe to run twice.
--
-- A clinic or company page used to exist only while at least 1 of its jobs could still be found in the jobs table. Once old job posts are deleted
-- (they will be, 3 years after they close), a clinic with only old jobs would have lost its page. These 2 numbers live on the clinic itself and
-- only ever grow, so deleting a job never lowers them and a page never disappears:
--   jobs_listed_count    how many jobs have ever gone live for this clinic (counted once, the first time a job gets its posting date)
--   last_job_listed_at   when the most recent of them went live
-- They are worked out by the database whenever a job first goes live (a trigger), so no website code has to keep them in step, and a renewal or
-- extension never counts again. The page shows them ("Last listed November 2026", "12 jobs listed on Kestrel").
--
-- Only the database changes these 2 columns: a clinic's own sign in can read its own row (it already could) but cannot write them, and visitors
-- cannot read them (the page reads them with the website's server key).

alter table public.employers add column if not exists jobs_listed_count integer not null default 0;
alter table public.employers add column if not exists last_job_listed_at timestamptz;

alter table public.employers drop constraint if exists employers_jobs_listed_count_check;
alter table public.employers add constraint employers_jobs_listed_count_check check (jobs_listed_count >= 0);

create or replace function public.note_job_listed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.posted_at is not null and (tg_op = 'INSERT' or old.posted_at is null) then
    update public.employers
       set jobs_listed_count = jobs_listed_count + 1,
           last_job_listed_at = greatest(coalesce(last_job_listed_at, new.posted_at), new.posted_at)
     where id = new.employer_id;
  end if;
  return null;
end $$;
revoke all on function public.note_job_listed() from public, anon, authenticated;

drop trigger if exists jobs_note_listed on public.jobs;
create trigger jobs_note_listed after insert or update of posted_at on public.jobs
  for each row execute function public.note_job_listed();

-- The record for jobs that are already there. Only a clinic still at its starting values is filled in, so running this again changes nothing.
update public.employers e
   set jobs_listed_count = s.n, last_job_listed_at = s.last
  from (select employer_id, count(*) as n, max(posted_at) as last from public.jobs where posted_at is not null group by employer_id) s
 where e.id = s.employer_id and e.jobs_listed_count = 0 and e.last_job_listed_at is null;

-- ======================================================================
-- 0064_retention_job_ended_and_pay_history.sql
-- ======================================================================
-- 0064: retention builds, stage 2 (Steve, 20th and 28th November 2026, CLAUDE.md item 26). Safe to run twice.
--
-- 1. jobs.ended_at: the moment a job ended (expired or closed). The daily job deletes applications 2 years after it, and the job post 3 years
--    after it. A job that goes live again (renewed or extended) has it cleared, so its 2 years start again from its next end.
-- 2. pay_history: when a job that was published is deleted, its pay is kept for good, by year, with nothing that names a clinic, a job or a
--    person. source_key is a one way fingerprint of the clinic with a private salt, used only to count how many different clinics a figure
--    comes from (the 10 posts from 3 clinics rule), and cannot be turned back into a clinic by anyone without the salt.
-- Payment and invoice records (job_payments, passes) are not touched: they are kept 6 years and never deleted with a job.

alter table public.jobs add column if not exists ended_at timestamptz;

create or replace function public.note_job_ended()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if new.status in ('expired', 'closed') then
      -- An expiry counts from the day it was due, a close from today.
      new.ended_at := case when new.status = 'expired' and old.expires_at is not null then least(old.expires_at, now()) else now() end;
    else
      new.ended_at := null;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.note_job_ended() from public, anon, authenticated;

drop trigger if exists jobs_note_ended on public.jobs;
create trigger jobs_note_ended before update of status on public.jobs
  for each row execute function public.note_job_ended();

-- Jobs that have already ended. Only those still without a date are filled in.
update public.jobs set ended_at = coalesce(expires_at, updated_at) where status in ('expired', 'closed') and ended_at is null;

create index if not exists jobs_ended_at_idx on public.jobs (ended_at) where ended_at is not null;

-- Anonymous pay, by year, kept for good. For the server only.
create table if not exists public.pay_history (
  id            uuid primary key default gen_random_uuid(),
  year          int not null check (year between 2020 and 2200),
  role_category text not null,
  province      text not null,
  pay_period    text not null,
  pay_min       numeric(10, 2) not null,
  pay_max       numeric(10, 2) not null,
  source_key    text not null,
  created_at    timestamptz not null default now()
);
create index if not exists pay_history_lookup_idx on public.pay_history (role_category, province, year);
alter table public.pay_history enable row level security;
revoke all on public.pay_history from anon, authenticated;

create or replace function public.keep_pay_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.posted_at is not null and old.status in ('live', 'expired', 'closed') and coalesce(old.is_seeded, false) = false
     and old.role_category is not null and old.province is not null and old.pay_period is not null
     and old.pay_min is not null and old.pay_max is not null then
    insert into public.pay_history (year, role_category, province, pay_period, pay_min, pay_max, source_key)
    values (extract(year from old.posted_at)::int, old.role_category, old.province, old.pay_period, old.pay_min, old.pay_max,
            md5('kestrel-pay-history-2026:' || old.employer_id::text));
  end if;
  return old;
end;
$$;
revoke all on function public.keep_pay_history() from public, anon, authenticated;

drop trigger if exists jobs_keep_pay_history on public.jobs;
create trigger jobs_keep_pay_history before delete on public.jobs
  for each row execute function public.keep_pay_history();

-- ======================================================================
-- 0065_job_openings.sql
-- ======================================================================
-- 0065: how many people a job is hiring for (Steve, 20th November 2026, CLAUDE.md item 27, built 28th November 2026). Safe to run twice.
--
-- A clinic hiring 3 associates or 2 assistants posts 1 job and says so, instead of posting the same job again. The number is 1 to 5 and counts as
-- 1 live post. "Mark 1 filled" (done by the website with the server key, since a live job cannot be edited by the clinic) takes 1 off, and the
-- job closes when the last opening is filled. Pricing for extra openings is not decided yet, so nothing here charges for them.

alter table public.jobs add column if not exists openings int not null default 1;

alter table public.jobs drop constraint if exists jobs_openings_range;
alter table public.jobs add constraint jobs_openings_range check (openings between 1 and 5);

grant select (openings) on public.jobs to anon;
grant insert (openings) on public.jobs to authenticated;
grant update (openings) on public.jobs to authenticated;

-- The copy kept when a live job is edited includes it, so the review queue can show what changed.
create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'headline', old.headline, 'openings', old.openings, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'pay_is_minimum', old.pay_is_minimum, 'pay_days_per_week', old.pay_days_per_week,
      'pay_percent_min', old.pay_percent_min, 'pay_percent_max', old.pay_percent_max,
      'pay_percent_of', old.pay_percent_of,
      'pay_expected_min', old.pay_expected_min, 'pay_expected_max', old.pay_expected_max, 'pay_expected_period', old.pay_expected_period,
      'tags_software', old.tags_software, 'tags_equipment', old.tags_equipment,
      'tags_specialties', old.tags_specialties,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;
revoke execute on function public.keep_live_version() from public, anon, authenticated;

-- ======================================================================
-- 0066_moving_to_canada.sql
-- ======================================================================
-- 0066: "I am planning to move to Canada" on a candidate profile (Steve, 28th November 2026, build list B6). Safe to run twice.
--
-- A tick on the candidate's own profile. When it is on, the candidate gives the province they plan to move to instead of a town, and a clinic sees
-- a plain line inside an application (never anywhere else). Kestrel does not check work status, visas or registration and says so. The planned
-- province is kept in the existing home_province column, and the move date is the existing "Available from" date.

alter table public.candidate_profiles add column if not exists moving_to_canada boolean not null default false;

-- Private to the candidate, like the rest of their profile: only they can write it, and a clinic sees it only inside an application.
grant insert (moving_to_canada) on public.candidate_profiles to authenticated;
grant update (moving_to_canada) on public.candidate_profiles to authenticated;

-- ======================================================================
-- 0067_clinic_logo.sql
-- ======================================================================
-- 0067: a clinic or company logo (Steve, 28th November 2026, build list B1). Safe to run twice.
--
-- The picture itself lives in a public storage bucket called clinic-logos (made by the website the first time a logo is uploaded). The website
-- checks and resizes it, takes off any location data, and saves its path here. Only the website's server can write the path: it is not granted to
-- a clinic's own sign in, so a clinic cannot point at someone else's picture. Anyone may read it, because logos are public. A logo is shown
-- only for a clinic that is claimed (a found listing never gets one) and only on pages that exist because a job was approved.

alter table public.employers add column if not exists logo_path text;

alter table public.employers drop constraint if exists employers_logo_path_length;
alter table public.employers add constraint employers_logo_path_length check (logo_path is null or char_length(logo_path) <= 200);

grant select (logo_path) on public.employers to anon, authenticated;

-- ======================================================================
-- 0068_candidate_skills.sql
-- ======================================================================
-- 0068: skills a candidate can list, and a switch to share them (Steve, 28th November 2026, build list B2). Safe to run twice.
--
-- `skills` holds the tests and equipment, dispensing and contact lens skills and languages a candidate ticked from the list kept in the website's
-- code (lib/skills.ts). Practice software stays in the existing software_skills column. Both are private to the candidate unless share_skills is
-- on, which is off by default. When it is on, a clinic sees them only inside an application it has received, read from the profile at that moment,
-- so switching it off, editing the list or deleting the account takes them away at once. Never sent to anyone else.

alter table public.candidate_profiles add column if not exists skills text[] not null default '{}';
alter table public.candidate_profiles add column if not exists share_skills boolean not null default false;

alter table public.candidate_profiles drop constraint if exists candidate_profiles_skills_count;
alter table public.candidate_profiles add constraint candidate_profiles_skills_count check (cardinality(skills) <= 30);

grant insert (skills, share_skills) on public.candidate_profiles to authenticated;
grant update (skills, share_skills) on public.candidate_profiles to authenticated;

-- ======================================================================
-- 0069_job_must_haves.sql
-- ======================================================================
-- 0069: up to 5 must-haves on a job (Steve, 28th November 2026, build list B3). Safe to run twice.
--
-- The clinic ticks up to 5 skills, tests or software from the lists in the website's code (lib/must-haves.ts) that the person really needs.
-- They are shown on the job post. On an application, the clinic sees how many a candidate has listed ("4 of 5 listed"), only when the candidate
-- chose to share skills (migration 0068), and never sorted, ranked or used to turn anyone away. Jobs already live are left as they are.

alter table public.jobs add column if not exists must_haves text[] not null default '{}';

alter table public.jobs drop constraint if exists jobs_must_haves_count;
alter table public.jobs add constraint jobs_must_haves_count check (cardinality(must_haves) <= 5);

grant select (must_haves) on public.jobs to anon;
grant insert (must_haves) on public.jobs to authenticated;
grant update (must_haves) on public.jobs to authenticated;

-- The copy kept when a live job is edited includes it, so the review queue can show what changed.
create or replace function public.keep_live_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'live' and new.status = 'in_review' then
    insert into public.job_versions (job_id, snapshot)
    values (old.id, jsonb_build_object(
      'title', old.title, 'headline', old.headline, 'openings', old.openings, 'must_haves', old.must_haves, 'role_category', old.role_category, 'employment_type', old.employment_type,
      'province', old.province, 'city', old.city, 'pay_period', old.pay_period, 'pay_min', old.pay_min, 'pay_max', old.pay_max,
      'pay_is_minimum', old.pay_is_minimum, 'pay_days_per_week', old.pay_days_per_week,
      'pay_percent_min', old.pay_percent_min, 'pay_percent_max', old.pay_percent_max,
      'pay_percent_of', old.pay_percent_of,
      'pay_expected_min', old.pay_expected_min, 'pay_expected_max', old.pay_expected_max, 'pay_expected_period', old.pay_expected_period,
      'tags_software', old.tags_software, 'tags_equipment', old.tags_equipment,
      'tags_specialties', old.tags_specialties,
      'is_existing_vacancy', old.is_existing_vacancy, 'uses_ai_screening', old.uses_ai_screening, 'description', old.description,
      'apply_method', old.apply_method, 'apply_url', old.apply_url, 'work_arrangement', old.work_arrangement,
      'territory', old.territory, 'pay_extras', old.pay_extras, 'posted_at', old.posted_at, 'expires_at', old.expires_at));
  end if;
  return null;
end;
$$;
revoke execute on function public.keep_live_version() from public, anon, authenticated;

-- ======================================================================
-- 0070_pay_history_secret_salt.sql
-- ======================================================================
-- 0070: a real secret salt for the pay history fingerprint (post clean up audit PC-02, Steve, 29th November 2026). Safe to run twice.
--
-- Migration 0064 made each saved pay row carry a one way fingerprint of the clinic, used only to count how many different clinics a figure comes
-- from. Its "private salt" was a fixed phrase written in that file, so anyone with the repository could recompute a clinic's fingerprint. The salt
-- now lives in a table only the database's own functions can read (never written in the repository), is made once, and is never shown or changed.
-- Rows saved before this migration have no way to be re-keyed (the clinic is not kept), so they are all given the same label, "legacy", which
-- counts as 1 clinic. That can only make the "10 posts from 3 clinics" rule stricter, never looser.

create table if not exists public.app_secrets (
  name       text primary key,
  value      text not null,
  created_at timestamptz not null default now()
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;

-- Made once. Running this again keeps the first value.
insert into public.app_secrets (name, value)
values ('pay_history_salt', encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text || clock_timestamp()::text, 'utf8')), 'hex'))
on conflict (name) do nothing;

create or replace function public.keep_pay_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  salt text;
begin
  if old.posted_at is not null and old.status in ('live', 'expired', 'closed') and coalesce(old.is_seeded, false) = false
     and old.role_category is not null and old.province is not null and old.pay_period is not null
     and old.pay_min is not null and old.pay_max is not null then
    select value into salt from public.app_secrets where name = 'pay_history_salt';
    insert into public.pay_history (year, role_category, province, pay_period, pay_min, pay_max, source_key)
    values (extract(year from old.posted_at)::int, old.role_category, old.province, old.pay_period, old.pay_min, old.pay_max,
            'k:' || encode(sha256(convert_to(coalesce(salt, 'unset') || ':' || old.employer_id::text, 'utf8')), 'hex'));
  end if;
  return old;
end;
$$;
revoke all on function public.keep_pay_history() from public, anon, authenticated;

-- Rows from before this migration used the old, guessable fingerprint. They share 1 label.
update public.pay_history set source_key = 'legacy' where source_key not like 'k:%' and source_key <> 'legacy';

-- ======================================================================
-- 0071_alert_email_choice.sql
-- ======================================================================
-- 0072_featured_jobs.sql
-- ======================================================================
-- 0072: featured jobs, the admin boost (Steve, 7th December 2026). Safe to run twice.
--
-- `featured_until` is the date a job stops being featured. A job is featured while that date is in the future, so a boost ends by itself and
-- nothing has to clean it up. Featured jobs are shown first on Newest and carry a "Featured" label. Visitors can read it (the label and the
-- order are public). Nobody can write it from a sign in, not even the clinic that owns the job: only the website's server sets it, from the
-- admin Jobs page, with a reason saved in the admin record. A paid boost later reuses the same column.

alter table public.jobs add column if not exists featured_until timestamptz;
create index if not exists jobs_featured_idx on public.jobs (featured_until) where featured_until is not null;

grant select (featured_until) on public.jobs to anon;
grant select (featured_until) on public.jobs to authenticated;
revoke insert (featured_until) on public.jobs from authenticated;
revoke update (featured_until) on public.jobs from authenticated;

-- ======================================================================
-- 0071: job alert emails get their own switch, apart from news (Steve, 29th November 2026, outside review finding TR-03). Safe to run twice.
--
-- Until now one Unsubscribe stopped everything, alerts included, so turning off the news box also stopped the alerts a person had set up. Now
-- profiles.unsubscribed_at means "no news, tips or offers" and profiles.alerts_unsubscribed_at means "no job alert emails" (the alerts a
-- person sets up, the clinics they follow and the saved job reminders). Each kind of email carries its own unsubscribe link, and a third
-- link stops everything. Only the website's server writes it. A person who had already unsubscribed keeps their alerts off.

alter table public.profiles add column if not exists alerts_unsubscribed_at timestamptz;

update public.profiles set alerts_unsubscribed_at = unsubscribed_at where unsubscribed_at is not null and alerts_unsubscribed_at is null;

-- ======================================================================
select thing, case when present then 'OK' when thing = 'private resume storage' then 'NOT YET (normal: it is created when the first resume is uploaded)' else 'MISSING' end as status
from (
  values
    ('table: waitlist', to_regclass('public.waitlist') is not null),
    ('table: profiles', to_regclass('public.profiles') is not null),
    ('table: employers', to_regclass('public.employers') is not null),
    ('table: employer_contacts', to_regclass('public.employer_contacts') is not null),
    ('table: jobs', to_regclass('public.jobs') is not null),
    ('table: candidate_profiles', to_regclass('public.candidate_profiles') is not null),
    ('table: applications', to_regclass('public.applications') is not null),
    ('table: application_events', to_regclass('public.application_events') is not null),
    ('table: application_notes', to_regclass('public.application_notes') is not null),
    ('table: ad_builder_uses', to_regclass('public.ad_builder_uses') is not null),
    ('table: job_alerts', to_regclass('public.job_alerts') is not null),
    ('table: job_reports', to_regclass('public.job_reports') is not null),
    ('table: email_suppressions (do not email list)', to_regclass('public.email_suppressions') is not null),
    ('table: listing_claims', to_regclass('public.listing_claims') is not null),
    ('table: job_templates', to_regclass('public.job_templates') is not null),
    ('table: cover_letter_templates', to_regclass('public.cover_letter_templates') is not null),
    ('table: application_drafts', to_regclass('public.application_drafts') is not null),
    ('column: candidate application email choice', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'notify_application_updates')),
    ('column: clinic new applicant email choice', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employer_contacts' and column_name = 'notify_new_applications')),
    ('column: terms agreed record', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'terms_version')),
    ('table: job_versions (copy of live wording)', to_regclass('public.job_versions') is not null),
    ('table: account_deletions', to_regclass('public.account_deletions') is not null),
    ('table: job_runs (daily job lock and heartbeat)', to_regclass('public.job_runs') is not null),
    ('column: closing soon email marker', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'expiry_reminded_at')),
    ('column: clinic applicant email frequency', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employer_contacts' and column_name = 'notify_frequency')),
    ('table: signup_gate (sign up closed until launch)', to_regclass('public.signup_gate') is not null),
    ('trigger: new accounts need an open gate or a ticket', exists (select 1 from pg_trigger where tgname = 'gate_new_users')),
    ('column: Google sign in account type', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'account_type_confirmed')),
    ('column: job alert frequency', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'job_alerts' and column_name = 'frequency')),
    ('column: clinic confirmed direct hire', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employers' and column_name = 'direct_hire_confirmed_at')),
    ('column: field based role area', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'territory')),
    ('column: extra pay', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'pay_extras')),
    ('column: work arrangement', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'work_arrangement')),
    ('column: waitlist email confirmed', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'waitlist' and column_name = 'confirmed_at')),
    ('column: unsubscribed date on profiles', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'unsubscribed_at')),
    ('column: unopened reminder on applications', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'applications' and column_name = 'reminded_at')),
    ('table: page_reads (found listings tool record)', to_regclass('public.page_reads') is not null),
    ('table: sign_in_attempts (sign in guard)', to_regclass('public.sign_in_attempts') is not null),
    ('column: job posted by an admin', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'posted_by_admin_id')),
    ('column: when a found listing was found', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'found_at')),
    ('rule: found listings live 21 days at most', exists (select 1 from pg_constraint where conname = 'jobs_found_listing_21_days')),
    ('table: clinic_leads (province search leads)', to_regclass('public.clinic_leads') is not null),
    ('table: outreach_contacts (clinic outreach sequence)', to_regclass('public.outreach_contacts') is not null),
    ('column: job extensions', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'extended_count')),
    ('table: job_daily_stats (job views and apply clicks)', to_regclass('public.job_daily_stats') is not null),
    ('function: record_job_event', exists (select 1 from pg_proc where proname = 'record_job_event')),
    ('column: candidate preferences (recommended jobs)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'pref_min_pay')),
    ('table: candidate_job_hides (not interested)', to_regclass('public.candidate_job_hides') is not null),
    ('column: where a waitlist sign up came from', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'waitlist' and column_name = 'utm_source')),
    ('table: onboarding_emails (first week emails sent)', to_regclass('public.onboarding_emails') is not null),
    ('columns: pay basis, percentage and tags on jobs', (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name in ('pay_is_minimum', 'pay_percent_min', 'pay_percent_max', 'pay_percent_of', 'tags_software', 'tags_equipment', 'tags_specialties')) = 7),
    ('columns: pay basis and tags on job templates', (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'job_templates' and column_name in ('pay_is_minimum', 'pay_percent_min', 'pay_percent_max', 'pay_percent_of', 'tags_software', 'tags_equipment', 'tags_specialties')) = 7),
    ('column: employee count band (private contact table)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employer_contacts' and column_name = 'employee_band')),
    ('column: candidate software skills', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'software_skills')),
    ('permission: candidates can save their job preferences', has_column_privilege('authenticated', 'public.candidate_profiles', 'home_city', 'UPDATE')),
    ('column: days a week on a daily rate', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'pay_days_per_week')),
    ('private resume storage', exists (select 1 from storage.buckets where id = 'cvs')),
    ('column: the application a clinic hired for a filled job', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'filled_application_id')),
    ('column: candidate first step seen', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'start_seen_at')),
    ('career stage answers cleared and no longer writable (0043)', not has_column_privilege('authenticated', 'public.candidate_profiles', 'career_stage', 'UPDATE') and not exists (select 1 from public.candidate_profiles where career_stage is not null)),
    ('columns: expected earnings beside percentage pay (0043)', (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name in ('pay_expected_min', 'pay_expected_max', 'pay_expected_period')) = 3 and has_column_privilege('anon', 'public.jobs', 'pay_expected_min', 'SELECT') and has_column_privilege('authenticated', 'public.jobs', 'pay_expected_period', 'UPDATE')),
    ('table: notifications (in account inbox)', to_regclass('public.notifications') is not null),
    ('permission: people can mark their own notifications read', has_column_privilege('authenticated', 'public.notifications', 'read_at', 'UPDATE')),
    ('column: when a name was last changed', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'name_changed_at')),
    ('rule: applications can be hired', exists (select 1 from pg_constraint where conname = 'applications_status_check' and pg_get_constraintdef(oid) like '%hired%')),
    ('permission removed: signed in people cannot change their own name directly (0040)', not has_column_privilege('authenticated', 'public.profiles', 'first_name', 'UPDATE') and not has_column_privilege('authenticated', 'public.profiles', 'full_name', 'UPDATE')),
    ('rule: no Quebec job in review or live (0040)', exists (select 1 from pg_constraint where conname = 'jobs_not_quebec_once_sent')),
    ('Quebec jobs already in review or live (should be 0 problems)', not exists (select 1 from public.jobs where status in ('in_review', 'live') and lower(btrim(province)) in ('quebec', 'québec', 'qc'))),
    ('rule: percentages and daily rates for optometrist roles only (0040)', exists (select 1 from pg_constraint where conname = 'jobs_optometrist_only_pay')),
    ('jobs for other roles already in review or live with a percentage or daily rate (should be 0 problems)', not exists (select 1 from public.jobs where status in ('in_review', 'live') and role_category is distinct from 'Optometrist' and (pay_period = 'day' or pay_percent_min is not null or pay_percent_max is not null))),
    ('rule: live jobs and their clinics are public through the visitor columns only (0040)', (select count(*) from pg_policies where schemaname = 'public' and policyname in ('Anyone can read live jobs', 'Anyone can read clinics that have live jobs') and roles = '{anon}') = 2),
    ('permissions: no table lets a visitor or signed in person truncate it, or add triggers or references (0040)', not exists (select 1 from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon', 'authenticated') and privilege_type in ('TRUNCATE', 'TRIGGER', 'REFERENCES'))),
    ('permissions: visitors hold nothing on the waitlist, and signed in people can read their own profile (0040)', not has_table_privilege('anon', 'public.waitlist', 'SELECT') and not has_table_privilege('authenticated', 'public.waitlist', 'SELECT') and has_table_privilege('authenticated', 'public.profiles', 'SELECT')),
    ('table: outreach_sends (clinic outreach emails sent)', to_regclass('public.outreach_sends') is not null),
    ('table: signup_tickets (one time sign up tickets)', to_regclass('public.signup_tickets') is not null),
    ('row level security is on for every table (should be 0 problems)', not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity)),
    ('rules: at least 51 access policies are in place', (select count(*) from pg_policies where schemaname = 'public') >= 51),
    ('rules: every table a visitor or signed in person can reach has an access policy (should be 0 problems)', not exists (select 1 from information_schema.role_table_grants g where g.table_schema = 'public' and g.grantee in ('anon', 'authenticated') and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = g.table_name)) and not exists (select 1 from information_schema.role_column_grants g where g.table_schema = 'public' and g.grantee in ('anon', 'authenticated') and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = g.table_name))),
    ('trigger: clinics cannot publish or change a live job (jobs_enforce_changes)', exists (select 1 from pg_trigger where tgname = 'jobs_enforce_changes' and tgrelid = 'public.jobs'::regclass and tgenabled <> 'D')),
    ('trigger: limit on open jobs for each clinic (jobs_limit_open)', exists (select 1 from pg_trigger where tgname = 'jobs_limit_open' and tgrelid = 'public.jobs'::regclass and tgenabled <> 'D')),
    ('trigger: a profile is made for every new account (on_auth_user_created)', exists (select 1 from pg_trigger where tgname = 'on_auth_user_created' and tgrelid = 'auth.users'::regclass and tgenabled <> 'D')),
    ('functions: a candidate reads their own applications with the shortlist hidden (0040)', (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in ('my_applications', 'my_application_events')) = 2 and has_function_privilege('authenticated', 'public.my_applications()', 'EXECUTE') and not has_function_privilege('anon', 'public.my_applications()', 'EXECUTE')),
    ('rule: candidates cannot read applications or their history directly (0040)', not exists (select 1 from pg_policies where schemaname = 'public' and policyname in ('Candidates can read their own applications', 'People can read the history of applications they can see'))),
    ('rule: every email sign up needs Kestrel''s ticket, even with the gate open (0041)', exists (select 1 from pg_proc where proname = 'gate_new_users' and pronamespace = 'public'::regnamespace and prosrc like '%Please sign up on the Kestrel website%') and exists (select 1 from pg_trigger where tgname = 'gate_new_users' and tgrelid = 'auth.users'::regclass and tgenabled <> 'D')),
    ('table: email_send_counts (emails sent each day, for the server only) (0042)', to_regclass('public.email_send_counts') is not null and exists (select 1 from pg_proc where proname = 'count_email_send' and pronamespace = 'public'::regnamespace) and not has_function_privilege('anon', 'public.count_email_send(integer)', 'EXECUTE') and not has_function_privilege('authenticated', 'public.count_email_send(integer)', 'EXECUTE')),
    ('rule: applications are kept when a job or clinic is deleted (0044)', exists (select 1 from pg_trigger where tgname = 'jobs_keep_applications' and tgrelid = 'public.jobs'::regclass and tgenabled <> 'D') and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'applications' and column_name = 'clinic_left_at') and exists (select 1 from pg_constraint where conname = 'applications_job_id_fkey' and confdeltype = 'n')),
    ('table: employer_members (clinic team, 0045)', to_regclass('public.employer_members') is not null),
    ('table: employer_invites (team invitations, 0045)', to_regclass('public.employer_invites') is not null),
    ('table: admin_actions (changes Kestrel made for a clinic, 0045)', to_regclass('public.admin_actions') is not null),
    ('function: can_edit_employer (team access, 0045)', exists (select 1 from pg_proc where proname = 'can_edit_employer')),
    ('table: support_requests (help requests and feedback, 0046)', to_regclass('public.support_requests') is not null),
    ('several locations for 1 owner (0047)', to_regclass('public.employers_owner_idx') is null and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employer_invites' and column_name = 'also_employer_ids')),
    ('table: job_payments (a card is saved at submission and charged at approval, 0048)', to_regclass('public.job_payments') is not null and not has_table_privilege('anon', 'public.job_payments', 'SELECT') and not has_column_privilege('authenticated', 'public.job_payments', 'stripe_payment_method_id', 'SELECT')),
    ('table: employer_billing (which Stripe customer a clinic is, for the server only, 0048)', to_regclass('public.employer_billing') is not null and not has_table_privilege('authenticated', 'public.employer_billing', 'SELECT')),
    ('table: job_activity (notes log for each job, for the server only, 0049)', to_regclass('public.job_activity') is not null and not has_table_privilege('authenticated', 'public.job_activity', 'SELECT') and not has_table_privilege('anon', 'public.job_activity', 'SELECT')),
    ('columns: invoice links on job_payments, readable by the clinic, the Stripe invoice id for the server only (0050)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'job_payments' and column_name = 'invoice_pdf_url') and has_column_privilege('authenticated', 'public.job_payments', 'invoice_pdf_url', 'SELECT') and not has_column_privilege('authenticated', 'public.job_payments', 'stripe_invoice_id', 'SELECT')),
    ('table: location_passes (a clinic pass for a location, the Stripe ids for the server only, 0051)', to_regclass('public.location_passes') is not null and has_column_privilege('authenticated', 'public.location_passes', 'status', 'SELECT') and not has_column_privilege('authenticated', 'public.location_passes', 'stripe_subscription_id', 'SELECT') and not has_table_privilege('anon', 'public.location_passes', 'SELECT')),
    ('rule: a job covered by a pass is a payment status (0051)', exists (select 1 from pg_constraint where conname = 'job_payments_status_check' and pg_get_constraintdef(oid) like '%covered_by_pass%')),
    ('table: founding_clinics (the first 50 clinics, for the server only, 0052)', to_regclass('public.founding_clinics') is not null and not has_table_privilege('anon', 'public.founding_clinics', 'SELECT') and not has_table_privilege('authenticated', 'public.founding_clinics', 'SELECT')),
    ('function: claim_founding_place is for the server only (0052)', exists (select 1 from pg_proc where proname = 'claim_founding_place' and pronamespace = 'public'::regnamespace) and not has_function_privilege('anon', 'public.claim_founding_place(uuid, integer)', 'EXECUTE') and not has_function_privilege('authenticated', 'public.claim_founding_place(uuid, integer)', 'EXECUTE')),
    ('columns: a pass remembers if it is a founding pass and its price lock (0052)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'location_passes' and column_name = 'price_locked_until') and has_column_privilege('authenticated', 'public.location_passes', 'price_locked_until', 'SELECT') and not has_column_privilege('authenticated', 'public.location_passes', 'stripe_schedule_id', 'SELECT')),
    ('column: an optional headline on a job, readable by visitors (0053)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'headline') and has_column_privilege('anon', 'public.jobs', 'headline', 'SELECT')),
    ('columns: a clinic''s social links readable by visitors, a candidate''s LinkedIn private (0054)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employers' and column_name = 'social_linkedin') and has_column_privilege('anon', 'public.employers', 'social_linkedin', 'SELECT') and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'linkedin_url') and not has_column_privilege('anon', 'public.candidate_profiles', 'linkedin_url', 'SELECT')),
    ('table: employer_interest (candidates asking about clinics not on Kestrel, for the server only, 0055)', to_regclass('public.employer_interest') is not null and not has_table_privilege('anon', 'public.employer_interest', 'SELECT') and not has_table_privilege('authenticated', 'public.employer_interest', 'SELECT')),
    ('columns: a candidate''s registration number, private to them and to a clinic through an application (0056)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'licence_number') and not has_column_privilege('anon', 'public.candidate_profiles', 'licence_number', 'SELECT') and has_column_privilege('authenticated', 'public.candidate_profiles', 'licence_number', 'UPDATE')),
    ('table: employer_follows (candidates following a clinic or company, for the server only, 0057)', to_regclass('public.employer_follows') is not null and not has_table_privilege('anon', 'public.employer_follows', 'SELECT') and not has_table_privilege('authenticated', 'public.employer_follows', 'SELECT')),
    ('columns: who has been told a clinic they asked about joined, still for the server only (0058)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employer_interest' and column_name = 'notified_at') and not has_table_privilege('authenticated', 'public.employer_interest', 'SELECT') and not has_column_privilege('authenticated', 'public.employer_interest', 'notified_at', 'SELECT')),
    ('table: saved_jobs (jobs candidates saved to apply for later, for the server only, 0059)', to_regclass('public.saved_jobs') is not null and not has_table_privilege('anon', 'public.saved_jobs', 'SELECT') and not has_table_privilege('authenticated', 'public.saved_jobs', 'SELECT')),
    ('rule: a job or clinic province must be 1 of Canada''s 13 provinces and territories (0060)', exists (select 1 from pg_constraint where conname = 'jobs_province_canada' and conrelid = 'public.jobs'::regclass) and exists (select 1 from pg_constraint where conname = 'employers_province_canada' and conrelid = 'public.employers'::regclass)),
    ('no existing job or clinic sits outside Canada''s provinces (should be 0 problems, 0060)', not exists (select 1 from public.jobs where province is not null and province not in ('Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon')) and not exists (select 1 from public.employers where province not in ('Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon'))),
    ('columns: a job''s sort date (the later of live and last extended) readable by visitors, and the free second chance marker for the server only (0061)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'sort_at') and has_column_privilege('anon', 'public.jobs', 'sort_at', 'SELECT') and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'free_repost_of') and not has_column_privilege('anon', 'public.jobs', 'free_repost_of', 'SELECT') and not has_column_privilege('authenticated', 'public.jobs', 'free_repost_of', 'INSERT') and not has_column_privilege('authenticated', 'public.jobs', 'free_repost_of', 'UPDATE')),
    ('column: a clinic page address saved once and never worked out again, the server alone can write it (0062)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employers' and column_name = 'public_slug') and not has_column_privilege('anon', 'public.employers', 'public_slug', 'SELECT') and not has_column_privilege('authenticated', 'public.employers', 'public_slug', 'UPDATE') and not has_column_privilege('authenticated', 'public.employers', 'public_slug', 'INSERT')),
    ('rule: no 2 clinics can share a page address (0062)', exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'employers_public_slug_key')),
    ('columns: a clinic keeps its own count of jobs listed and when it last listed one, worked out by the database, not writable by a clinic (0063)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employers' and column_name = 'jobs_listed_count') and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employers' and column_name = 'last_job_listed_at') and exists (select 1 from pg_trigger where tgname = 'jobs_note_listed' and tgrelid = 'public.jobs'::regclass) and not has_column_privilege('anon', 'public.employers', 'jobs_listed_count', 'SELECT') and not has_column_privilege('authenticated', 'public.employers', 'jobs_listed_count', 'UPDATE') and not has_column_privilege('authenticated', 'public.employers', 'last_job_listed_at', 'UPDATE')),
    ('every clinic that has had a job go live has a listing record (should be 0 problems, 0063)', not exists (select 1 from public.employers e where coalesce((to_jsonb(e) ->> 'jobs_listed_count')::int, 0) = 0 and exists (select 1 from public.jobs j where j.employer_id = e.id and j.posted_at is not null))),
    ('columns: a job''s ended date, for the server only, and the table of anonymous pay kept by year, for the server only (0064)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'ended_at') and to_regclass('public.pay_history') is not null and not has_column_privilege('anon', 'public.jobs', 'ended_at', 'SELECT') and not has_column_privilege('authenticated', 'public.jobs', 'ended_at', 'UPDATE') and not has_table_privilege('anon', 'public.pay_history', 'SELECT') and not has_table_privilege('authenticated', 'public.pay_history', 'SELECT') and exists (select 1 from pg_trigger where tgname = 'jobs_note_ended' and tgrelid = 'public.jobs'::regclass) and exists (select 1 from pg_trigger where tgname = 'jobs_keep_pay_history' and tgrelid = 'public.jobs'::regclass)),
    ('every ended job has an ended date (should be 0 problems, 0064)', not exists (select 1 from public.jobs j where j.status in ('expired','closed') and to_jsonb(j) ->> 'ended_at' is null)),
    ('column: how many people a job is hiring for, 1 to 5, readable by visitors (0065)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'openings') and exists (select 1 from pg_constraint where conname = 'jobs_openings_range' and conrelid = 'public.jobs'::regclass) and has_column_privilege('anon', 'public.jobs', 'openings', 'SELECT')),
    ('column: a candidate says they are planning to move to Canada, private to them (0066)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'moving_to_canada') and not has_column_privilege('anon', 'public.candidate_profiles', 'moving_to_canada', 'SELECT')),
    ('column: a clinic logo path, readable by visitors, written only by the website (0067)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employers' and column_name = 'logo_path') and has_column_privilege('anon', 'public.employers', 'logo_path', 'SELECT') and not has_column_privilege('authenticated', 'public.employers', 'logo_path', 'UPDATE') and not has_column_privilege('authenticated', 'public.employers', 'logo_path', 'INSERT')),
    ('columns: a candidate''s skills and the switch to share them, private to them and off by default (0068)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'skills') and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'candidate_profiles' and column_name = 'share_skills' and column_default = 'false') and not has_column_privilege('anon', 'public.candidate_profiles', 'skills', 'SELECT') and not has_column_privilege('anon', 'public.candidate_profiles', 'share_skills', 'SELECT')),
    ('column: up to 5 must-haves on a job, readable by visitors (0069)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'must_haves') and exists (select 1 from pg_constraint where conname = 'jobs_must_haves_count' and conrelid = 'public.jobs'::regclass) and has_column_privilege('anon', 'public.jobs', 'must_haves', 'SELECT')),
    ('table: app_secrets holds the pay history salt, for the database functions only, and pay history no longer uses the old guessable fingerprint (0070)', to_regclass('public.app_secrets') is not null and not has_table_privilege('anon', 'public.app_secrets', 'SELECT') and not has_table_privilege('authenticated', 'public.app_secrets', 'SELECT') and exists (select 1 from public.app_secrets where name = 'pay_history_salt' and char_length(value) >= 32) and not exists (select 1 from public.pay_history where source_key not like 'k:%' and source_key <> 'legacy')),
    ('column: job alert emails have their own switch, apart from news, written only by the website (0071)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'alerts_unsubscribed_at') and not has_column_privilege('anon', 'public.profiles', 'alerts_unsubscribed_at', 'SELECT') and not has_column_privilege('authenticated', 'public.profiles', 'alerts_unsubscribed_at', 'UPDATE')),
    ('everyone who unsubscribed before keeps their job alerts off (should be 0 problems, 0071)', not exists (select 1 from public.profiles p where p.unsubscribed_at is not null and p.alerts_unsubscribed_at is null)),
    ('column: when a job stops being featured, readable by visitors, written only by the website (0072)', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'jobs' and column_name = 'featured_until') and has_column_privilege('anon', 'public.jobs', 'featured_until', 'SELECT') and not has_column_privilege('authenticated', 'public.jobs', 'featured_until', 'UPDATE') and not has_column_privilege('authenticated', 'public.jobs', 'featured_until', 'INSERT')),
    ('people without a profile (should be 0 problems)', not exists (select 1 from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id)))
) as checks(thing, present)
order by 2, 1;
