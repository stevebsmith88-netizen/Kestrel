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
