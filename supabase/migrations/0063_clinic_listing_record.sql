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
