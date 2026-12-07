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
