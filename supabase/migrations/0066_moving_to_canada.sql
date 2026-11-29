-- 0066: "I am planning to move to Canada" on a candidate profile (Steve, 28th November 2026, build list B6). Safe to run twice.
--
-- A tick on the candidate's own profile. When it is on, the candidate gives the province they plan to move to instead of a town, and a clinic sees
-- a plain line inside an application (never anywhere else). Kestrel does not check work status, visas or registration and says so. The planned
-- province is kept in the existing home_province column, and the move date is the existing "Available from" date.

alter table public.candidate_profiles add column if not exists moving_to_canada boolean not null default false;

-- Private to the candidate, like the rest of their profile: only they can write it, and a clinic sees it only inside an application.
grant insert (moving_to_canada) on public.candidate_profiles to authenticated;
grant update (moving_to_canada) on public.candidate_profiles to authenticated;
