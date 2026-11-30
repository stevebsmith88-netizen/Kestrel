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
