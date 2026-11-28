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
