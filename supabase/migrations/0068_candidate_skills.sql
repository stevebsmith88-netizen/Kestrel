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
