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
