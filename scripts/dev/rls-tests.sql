-- Development only. The access tests from audit part 1 (area B), kept so they can be run again. Run with: bash scripts/dev/rls-tests.sh
-- It seeds 2 candidates (Ann, Bo), 2 clinics (C, D) and an admin, then tries things as each of them, as a visitor and as the website's server,
-- and writes one row per test into t.results. Every attempt is undone straight away, so the tests do not disturb one another.
-- Never run this on the live or demo database: it opens the sign up gate and adds made up people.

drop schema if exists t cascade;
create schema t;
create table t.people (name text primary key, id uuid not null);
create table t.results (n serial primary key, finding text, label text, want text, got text, detail text, pass boolean);

-- ---------------------------------------------------------------- the made up people and their records

update public.signup_gate set open = true;
delete from auth.users where email like '%@rls.test';

insert into t.people values
  ('ann', gen_random_uuid()), ('bo', gen_random_uuid()), ('clinic_c', gen_random_uuid()), ('clinic_d', gen_random_uuid()), ('admin', gen_random_uuid()),
  -- 0045: clinic C's team. Edith can view and edit, Vic can view only, Nell has a clinic account but no clinic, m3 to m5 fill the team up.
  ('clinic_edith', gen_random_uuid()), ('clinic_vic', gen_random_uuid()), ('clinic_nell', gen_random_uuid()),
  ('clinic_m3', gen_random_uuid()), ('clinic_m4', gen_random_uuid()), ('clinic_m5', gen_random_uuid());

insert into auth.users (id, email, raw_user_meta_data)
select id, name || '@rls.test',
       jsonb_build_object('role', case when name like 'clinic%' then 'clinic' else 'candidate' end, 'first_name', initcap(name), 'last_name', 'Test',
                          'signup_ticket', public.issue_signup_ticket())
from t.people;
update public.profiles set role = 'admin' where id = (select id from t.people where name = 'admin');
-- Ann changed her name a moment ago, so her 30 day hold is on.
update public.profiles set name_changed_at = now() where id = (select id from t.people where name = 'ann');

create table t.things (name text primary key, id uuid not null default gen_random_uuid());
insert into t.things (name) values ('employer_c'), ('employer_d'), ('job_c_live'), ('job_c_draft'), ('job_d_live'), ('app_ann_c');

insert into public.employers (id, owner_id, clinic_name, practice_type, province, city)
values ((select id from t.things where name = 'employer_c'), (select id from t.people where name = 'clinic_c'), 'Clinic C', 'independent', 'Ontario', 'Guelph'),
       ((select id from t.things where name = 'employer_d'), (select id from t.people where name = 'clinic_d'), 'Clinic D', 'independent', 'Alberta', 'Red Deer');
insert into public.employer_contacts (employer_id, notify_email)
values ((select id from t.things where name = 'employer_c'), 'c@rls.test'), ((select id from t.things where name = 'employer_d'), 'd@rls.test');

insert into public.jobs (id, employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status, posted_at, expires_at, review_note)
values
  ((select id from t.things where name = 'job_c_live'), (select id from t.things where name = 'employer_c'), 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 50000, 60000, true, false,
   'A made up job used only by the access tests in scripts/dev.', 'live', now(), now() + interval '20 days', 'a private note from the review'),
  ((select id from t.things where name = 'job_d_live'), (select id from t.things where name = 'employer_d'), 'Optometrist', 'Optometrist', 'Full time', 'Alberta', 'Red Deer', 'year', 120000, 150000, true, false,
   'A made up job used only by the access tests in scripts/dev.', 'live', now(), now() + interval '20 days', null);
insert into public.jobs (id, employer_id, title, status)
values ((select id from t.things where name = 'job_c_draft'), (select id from t.things where name = 'employer_c'), 'Draft job', 'draft');

insert into public.candidate_profiles (user_id, profession) select id, 'Optician' from t.people where name in ('ann', 'bo');

insert into public.employer_members (employer_id, user_id, level)
values ((select id from t.things where name = 'employer_c'), (select id from t.people where name = 'clinic_edith'), 'edit'),
       ((select id from t.things where name = 'employer_c'), (select id from t.people where name = 'clinic_vic'), 'view');

insert into public.applications (id, job_id, candidate_id, status, applicant, job_title, clinic_name, job_location, viewed_at)
values ((select id from t.things where name = 'app_ann_c'), (select id from t.things where name = 'job_c_live'), (select id from t.people where name = 'ann'),
        'shortlisted', '{"name": "Ann Test"}', 'Optician', 'Clinic C', 'Guelph, Ontario', now());
insert into public.application_events (application_id, status, created_at)
select (select id from t.things where name = 'app_ann_c'), s, now() - interval '3 hours' + (o || ' hours')::interval
from unnest(array['applied', 'viewed', 'shortlisted']) with ordinality as x(s, o);

insert into public.notifications (user_id, kind, title) select id, 'test', 'A message for ' || name from t.people;
insert into public.waitlist (audience, first_name, email, province, consent, consent_text) values ('candidate', 'Wendy', 'wendy@rls.test', 'Ontario', true, 'test wording')
on conflict (email) do nothing;

-- ---------------------------------------------------------------- the helper

-- who:  'visitor' (not signed in), 'server' (the website's own key), 'sign_up_service' (Supabase's own sign up service, which anyone
--       can reach with the public browser key), or a name from t.people (signed in as that person)
-- kind: 'count' (how many rows a read returns), 'value' (the first value a read returns), 'write' (how many rows a change touches)
-- want: 'refused' (the database said no), 'blocked' (said no, or 0 rows), 'N rows', an exact value, or 'not X' (anything except X)
-- In the SQL, {name} is replaced by that person's or thing's id.
create or replace function t.try(finding text, label text, who text, kind text, statement text, want text) returns void language plpgsql as $$
declare
  got text; detail text; n bigint; r record;
  uid text := coalesce((select id::text from t.people where name = who), '');
begin
  for r in select name, id from t.people union all select name, id from t.things loop
    statement := replace(statement, '{' || r.name || '}', r.id::text);
  end loop;
  begin
    perform set_config('request.jwt.claim.sub', uid, true);
    if who = 'visitor' then set local role anon; elsif who = 'sign_up_service' then set local role supabase_auth_admin; elsif who <> 'server' then set local role authenticated; end if;
    if kind = 'count' then
      execute 'select count(*) from (' || statement || ') q' into n; got := n || ' rows';
    elsif kind = 'value' then
      execute statement into got; got := coalesce(got, '(nothing)');
    else
      execute statement; get diagnostics n = row_count; got := n || ' rows';
    end if;
    raise exception using errcode = 'KT001', message = 'undo this attempt';
  exception
    when sqlstate 'KT001' then null;
    when others then got := 'refused'; detail := sqlerrm;
  end;
  insert into t.results (finding, label, want, got, detail, pass)
  values (finding, label, want, got, detail,
          case when want = 'blocked' then got in ('refused', '0 rows')
               when want like 'not %' then got <> substr(want, 5)
               else got = want end);
end;
$$;

-- ---------------------------------------------------------------- what already held in the audit (kept so it stays that way)

-- Payments (0048): clinic C has 2, clinic D has 1.
insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status, stripe_payment_method_id, stripe_payment_intent_id)
values
  ((select id from t.things where name = 'job_c_draft'), (select id from t.things where name = 'employer_c'), 'Optician', 'Clinic C', 'opticians', 7900, 'card_saved', 'pm_test_c', null),
  ((select id from t.things where name = 'job_c_live'), (select id from t.things where name = 'employer_c'), 'Optician', 'Clinic C', 'opticians', 7900, 'charged', 'pm_test_c', 'pi_test_c'),
  ((select id from t.things where name = 'job_d_live'), (select id from t.things where name = 'employer_d'), 'Optician', 'Clinic D', 'opticians', 7900, 'card_saved', 'pm_test_d', null);

-- A pass (0051): clinic C has an active Clinic pass.
insert into public.location_passes (employer_id, plan, status, stripe_subscription_id, stripe_payment_method_id, current_period_end)
values ((select id from t.things where name = 'employer_c'), 'clinic_pass', 'active', 'sub_test_c', 'pm_pass_c', now() + interval '20 days');

select t.try('held', 'visitor cannot read profiles', 'visitor', 'count', 'select id from public.profiles', 'blocked');
select t.try('held', 'visitor cannot read candidate profiles', 'visitor', 'count', 'select user_id from public.candidate_profiles', 'blocked');
select t.try('held', 'visitor cannot read applications', 'visitor', 'count', 'select id from public.applications', 'blocked');
select t.try('held', 'visitor cannot read inbox messages', 'visitor', 'count', 'select id from public.notifications', 'blocked');
select t.try('held', 'visitor cannot read the waitlist', 'visitor', 'count', 'select id from public.waitlist', 'blocked');
select t.try('held', 'visitor cannot read clinic contact emails', 'visitor', 'count', 'select notify_email from public.employer_contacts', 'blocked');
select t.try('held', 'visitor cannot read the first week email record', 'visitor', 'count', 'select user_id from public.onboarding_emails', 'blocked');
select t.try('held', 'visitor cannot write to the waitlist', 'visitor', 'write', $$insert into public.waitlist (audience, first_name, email, province, consent, consent_text) values ('candidate', 'X', 'x@rls.test', 'Ontario', true, 'x')$$, 'refused');
select t.try('held', 'visitor cannot write to an inbox', 'visitor', 'write', $$insert into public.notifications (user_id, kind, title) values ('{ann}', 'x', 'x')$$, 'refused');
select t.try('held', 'visitor sees the 2 live jobs', 'visitor', 'count', 'select id, title, pay_min from public.jobs', '2 rows');
select t.try('held', 'visitor sees the 2 clinics with live jobs', 'visitor', 'count', 'select id, clinic_name from public.employers', '2 rows');
select t.try('held', 'visitor cannot read a review note', 'visitor', 'count', 'select review_note from public.jobs', 'refused');
select t.try('held', 'visitor cannot read a clinic owner id', 'visitor', 'count', 'select owner_id from public.employers', 'refused');

select t.try('held', 'Bo reads only her own profile', 'bo', 'count', 'select id from public.profiles', '1 rows');
select t.try('held', 'Bo reads only her own candidate profile', 'bo', 'count', 'select user_id from public.candidate_profiles', '1 rows');
select t.try('held', 'Bo reads only her own inbox', 'bo', 'count', 'select id from public.notifications', '1 rows');
select t.try('held', 'Bo sees none of Ann''s applications', 'bo', 'count', 'select id from public.applications', 'blocked');
select t.try('held', 'Bo cannot change Ann''s name', 'bo', 'write', $$update public.profiles set first_name = 'Hacked' where id = '{ann}'$$, 'blocked');
select t.try('held', 'Bo cannot change Ann''s inbox', 'bo', 'write', $$update public.notifications set read_at = now() where user_id = '{ann}'$$, 'blocked');
select t.try('held', 'nobody can make themselves an admin', 'bo', 'write', $$update public.profiles set role = 'admin' where id = '{bo}'$$, 'refused');
select t.try('held', 'nobody can clear their own name hold', 'ann', 'write', $$update public.profiles set name_changed_at = null where id = '{ann}'$$, 'refused');

select t.try('held', 'Ann cannot change her application', 'ann', 'write', $$update public.applications set status = 'offer' where id = '{app_ann_c}'$$, 'refused');
select t.try('held', 'Ann cannot create an application without the website', 'ann', 'write', $$insert into public.applications (job_id, candidate_id, applicant, job_title, clinic_name, job_location) values ('{job_d_live}', '{ann}', '{}', 'x', 'x', 'x')$$, 'refused');
select t.try('held', 'Ann cannot repoint her resume file', 'ann', 'write', $$update public.candidate_profiles set cv_path = 'someone/else.pdf' where user_id = '{ann}'$$, 'refused');
select t.try('held', 'Ann cannot forge an inbox message', 'ann', 'write', $$insert into public.notifications (user_id, kind, title) values ('{ann}', 'x', 'x')$$, 'refused');
select t.try('held', 'Ann cannot edit an inbox message', 'ann', 'write', $$update public.notifications set title = 'x' where user_id = '{ann}'$$, 'refused');
select t.try('held', 'Ann cannot delete an inbox message', 'ann', 'write', $$delete from public.notifications where user_id = '{ann}'$$, 'refused');
select t.try('held', 'Ann can mark her own message read', 'ann', 'write', $$update public.notifications set read_at = now() where user_id = '{ann}'$$, '1 rows');
select t.try('held', 'Ann can hide a job for herself', 'ann', 'write', $$insert into public.candidate_job_hides (user_id, job_id) values ('{ann}', '{job_d_live}')$$, '1 rows');
select t.try('held', 'Ann cannot hide a job for Bo', 'ann', 'write', $$insert into public.candidate_job_hides (user_id, job_id) values ('{bo}', '{job_d_live}')$$, 'refused');
select t.try('held', 'a candidate account cannot create a clinic', 'ann', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) values ('{ann}', 'Fake', 'independent', 'Ontario', 'Guelph')$$, 'refused');

select t.try('held', 'clinic D sees no candidate profiles', 'clinic_d', 'count', 'select user_id from public.candidate_profiles', 'blocked');
select t.try('held', 'clinic D sees no applications', 'clinic_d', 'count', 'select id from public.applications', 'blocked');
select t.try('held', 'clinic D sees no application history', 'clinic_d', 'count', 'select id from public.application_events', 'blocked');
select t.try('held', 'clinic C sees Ann''s application', 'clinic_c', 'count', 'select id from public.applications', '1 rows');
select t.try('held', 'clinic C sees nothing of Ann''s profile', 'clinic_c', 'count', 'select user_id from public.candidate_profiles', 'blocked');
select t.try('held', 'a clinic cannot change an application directly', 'clinic_c', 'write', $$update public.applications set status = 'offer' where id = '{app_ann_c}'$$, 'refused');
select t.try('held', 'a clinic cannot publish its own job', 'clinic_c', 'write', $$update public.jobs set status = 'live' where id = '{job_c_draft}'$$, 'refused');
select t.try('held', 'a clinic cannot edit a live job', 'clinic_c', 'write', $$update public.jobs set title = 'Changed' where id = '{job_c_live}'$$, 'refused');
select t.try('held', 'a clinic cannot edit another clinic''s job', 'clinic_c', 'write', $$update public.jobs set status = 'closed' where id = '{job_d_live}'$$, 'blocked');
select t.try('held', 'a clinic cannot delete another clinic''s job', 'clinic_c', 'write', $$delete from public.jobs where id = '{job_d_live}'$$, 'blocked');
select t.try('held', 'a clinic cannot take over another clinic', 'clinic_c', 'write', $$update public.employers set clinic_name = 'Mine now' where id = '{employer_d}'$$, 'blocked');
select t.try('held', 'a clinic cannot mark itself claimed', 'clinic_c', 'write', $$update public.employers set claimed = true where id = '{employer_c}'$$, 'refused');
select t.try('held', 'a clinic can send a complete Ontario job for review', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, '1 rows');
select t.try('held', 'a job with no pay cannot go to review', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, 'refused');

select t.try('held', 'a signed in person cannot call claim_job_run', 'bo', 'value', $$select public.claim_job_run('daily', 60)::text$$, 'refused');
select t.try('held', 'a signed in person cannot call issue_signup_ticket', 'bo', 'value', 'select public.issue_signup_ticket()::text', 'refused');
select t.try('held', 'a visitor cannot call issue_signup_ticket', 'visitor', 'value', 'select public.issue_signup_ticket()::text', 'refused');
select t.try('held', 'a visitor cannot call record_job_event', 'visitor', 'value', $$select public.record_job_event('{job_c_live}', 'view')::text$$, 'refused');

-- ---------------------------------------------------------------- P1-15: the shortlist stays private from the candidate

select t.try('P1-15', 'Ann cannot read "shortlisted" on her application', 'ann', 'value', $$select status from public.applications where id = '{app_ann_c}'$$, 'not shortlisted');
select t.try('P1-15', 'Ann cannot read a "shortlisted" step in the history', 'ann', 'count', $$select id from public.application_events where status = 'shortlisted'$$, 'blocked');
select t.try('P1-15', 'clinic C still sees the shortlist', 'clinic_c', 'value', $$select status from public.applications where id = '{app_ann_c}'$$, 'shortlisted');
select t.try('P1-15', 'clinic C still sees the full history', 'clinic_c', 'count', 'select id from public.application_events', '3 rows');

-- ---------------------------------------------------------------- P1-16 and P1-33: the name hold cannot be skipped

select t.try('P1-16', 'Ann cannot change her own name directly', 'ann', 'write', $$update public.profiles set first_name = 'Zed', last_name = 'New', full_name = 'Zed New' where id = '{ann}'$$, 'refused');
select t.try('P1-16', 'Bo (no hold) cannot change her name directly either', 'bo', 'write', $$update public.profiles set full_name = 'Zed New' where id = '{bo}'$$, 'refused');
select t.try('P1-16', 'the website''s server can save a name', 'server', 'write', $$update public.profiles set first_name = 'Zed', last_name = 'New', full_name = 'Zed New', name_changed_at = now() where id = '{bo}'$$, '1 rows');
select t.try('P1-16', 'Ann can still read her own profile', 'ann', 'value', $$select first_name from public.profiles where id = '{ann}'$$, 'Ann');

-- ---------------------------------------------------------------- P1-28: no Quebec job past a draft

select t.try('P1-28', 'a clinic cannot send a Quebec job for review', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Quebec', 'Gatineau', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, 'refused');
select t.try('P1-28', 'a clinic cannot move a draft to Quebec and send it', 'clinic_c', 'write', $$update public.jobs set role_category = 'Optician', employment_type = 'Full time', province = 'Quebec', city = 'Gatineau', pay_period = 'year', pay_min = 50000, pay_max = 60000, is_existing_vacancy = true, uses_ai_screening = false, description = 'A made up job used only by the access tests in scripts/dev.', status = 'in_review' where id = '{job_c_draft}'$$, 'refused');
select t.try('P1-28', 'even the server cannot make a Quebec job live', 'server', 'write', $$update public.jobs set province = 'Quebec' where id = '{job_c_live}'$$, 'refused');
select t.try('P1-28', 'a Quebec job that somehow exists can still be closed', 'server', 'write', $$update public.jobs set province = 'Quebec', status = 'closed' where id = '{job_c_live}'$$, '1 rows');

select t.try('P1-57', 'a field based job based in Ontario can cover an area that includes Quebec (Steve allowed it, 12th November 2026)', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status, work_arrangement, territory) values ('{employer_c}', 'Territory representative', 'Sales or territory representative', 'Full time', 'Ontario', 'Ottawa', 'year', 70000, 90000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review', 'field', 'Eastern Ontario and western Quebec')$$, '1 rows');

-- ---------------------------------------------------------------- P1-44: percentages and daily rates are for optometrist roles

select t.try('P1-44', 'an optician job cannot use a daily rate', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Locum', 'Ontario', 'Guelph', 'day', 300, 400, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, 'refused');
select t.try('P1-44', 'an optician job cannot be paid by percentage', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_percent_min, pay_percent_max, pay_percent_of, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 30, 35, 'production', true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, 'refused');
select t.try('P1-44', 'an optometrist job can use a daily rate', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optometrist', 'Optometrist', 'Locum', 'Ontario', 'Guelph', 'day', 700, 900, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, '1 rows');
select t.try('P1-44', 'an optometrist job can be paid by percentage', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_percent_min, pay_percent_max, pay_percent_of, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optometrist', 'Optometrist', 'Full time', 'Ontario', 'Guelph', 30, 35, 'production', true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, '1 rows');

-- ---------------------------------------------------------------- 0043: expected earnings beside a percentage, and no career stage
select t.try('0043', 'a clinic can send a percentage job with its expected earnings', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_percent_min, pay_percent_max, pay_percent_of, pay_expected_min, pay_expected_max, pay_expected_period, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optometrist', 'Optometrist', 'Full time', 'Ontario', 'Guelph', 30, 35, 'production', 800, 1000, 'day', true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, '1 rows');
select t.try('0043', 'expected earnings must be complete (a minimum with no maximum is refused)', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, pay_expected_min, pay_expected_period, status) values ('{employer_c}', 'Draft', 'Optometrist', 800, 'day', 'draft')$$, 'refused');
select t.try('0043', 'a visitor can read the expected earnings of a live job', 'visitor', 'count', 'select pay_expected_min, pay_expected_max, pay_expected_period from public.jobs', '2 rows');
select t.try('0043', 'a candidate can no longer save a career stage answer', 'ann', 'write', $$update public.candidate_profiles set career_stage = 'working' where user_id = '{ann}'$$, 'refused');
select t.try('P1-44', 'an optician draft with a daily rate can still be saved and fixed', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, pay_period, pay_min, pay_max, status) values ('{employer_c}', 'Optician', 'Optician', 'day', 300, 400, 'draft')$$, '1 rows');

-- ---------------------------------------------------------------- P1-41: signed in people get no wider view of other people's jobs and clinics

select t.try('P1-41', 'Bo cannot read review notes on live jobs', 'bo', 'count', 'select review_note from public.jobs', 'blocked');
select t.try('P1-41', 'Bo cannot read who posted or who was hired', 'bo', 'count', 'select posted_by_admin_id, filled_application_id from public.jobs', 'blocked');
select t.try('P1-41', 'Bo cannot read a clinic owner id', 'bo', 'count', 'select owner_id from public.employers', 'blocked');
select t.try('P1-41', 'clinic C cannot read the private columns of clinic D''s job', 'clinic_c', 'count', $$select review_note from public.jobs where id = '{job_d_live}'$$, 'blocked');
select t.try('P1-41', 'clinic C reads every column of its own 2 jobs', 'clinic_c', 'count', 'select * from public.jobs', '2 rows');
select t.try('P1-41', 'clinic C reads its own review note', 'clinic_c', 'value', $$select review_note from public.jobs where id = '{job_c_live}'$$, 'a private note from the review');
select t.try('P1-41', 'clinic C reads its own clinic by owner', 'clinic_c', 'count', $$select * from public.employers where owner_id = '{clinic_c}'$$, '1 rows');
select t.try('P1-41', 'the admin reads every job', 'admin', 'count', 'select * from public.jobs', '3 rows');
select t.try('P1-41', 'the admin reads every clinic', 'admin', 'count', 'select * from public.employers', '2 rows');
select t.try('P1-41', 'a clinic still reads the numbers for its own jobs', 'clinic_c', 'count', 'select * from public.job_daily_stats', '0 rows');

-- ---------------------------------------------------------------- P1-42: no leftover default permissions

select t.try('P1-42', 'a visitor cannot empty the waitlist', 'visitor', 'write', 'truncate public.waitlist', 'refused');
select t.try('P1-42', 'a signed in person cannot empty profiles', 'bo', 'write', 'truncate public.profiles cascade', 'refused');
select t.try('P1-42', 'waitlist: nothing for visitors', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'waitlist' and grantee = 'anon'$$, '(nothing)');
select t.try('P1-42', 'waitlist: nothing for signed in people', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'waitlist' and grantee = 'authenticated'$$, '(nothing)');
select t.try('P1-42', 'onboarding_emails: nothing for visitors or signed in people', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'onboarding_emails' and grantee in ('anon', 'authenticated')$$, '(nothing)');
select t.try('P1-42', 'candidate_job_hides: nothing for visitors', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'candidate_job_hides' and grantee = 'anon'$$, '(nothing)');
select t.try('P1-42', 'candidate_job_hides: read and remove for signed in people (adding is given column by column, tested above by "Ann can hide a job for herself")', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'candidate_job_hides' and grantee = 'authenticated'$$, 'DELETE, SELECT');
select t.try('P1-42', 'candidate_job_hides: a candidate cannot backdate a hidden job', 'ann', 'write', $$insert into public.candidate_job_hides (user_id, job_id, created_at) values ('{ann}', '{job_d_live}', '2020-01-01')$$, 'refused');
select t.try('P1-42', 'profiles: nothing for visitors', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'profiles' and grantee = 'anon'$$, '(nothing)');
select t.try('P1-42', 'profiles: read only for signed in people', 'server', 'value', $$select string_agg(privilege_type, ', ' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'profiles' and grantee = 'authenticated'$$, 'SELECT');
select t.try('P1-42', 'no table lets a visitor or signed in person truncate, add triggers or add references', 'server', 'value', $$select string_agg(distinct table_name, ', ' order by table_name) from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon', 'authenticated') and privilege_type in ('TRUNCATE', 'TRIGGER', 'REFERENCES')$$, '(nothing)');
select t.try('P1-42', 'Ann can still bring back a hidden job', 'ann', 'write', $$delete from public.candidate_job_hides where user_id = '{ann}'$$, '0 rows');

-- ---------------------------------------------------------------- P1-15, the design Steve chose (C): the database hands a candidate a masked copy
select t.try('P1-15', 'Ann reads her application through my_applications', 'ann', 'count', 'select * from public.my_applications()', '1 rows');
select t.try('P1-15', 'my_applications shows a shortlist as Viewed', 'ann', 'value', 'select status from public.my_applications()', 'viewed');
select t.try('P1-15', 'my_applications does not give away when the shortlist happened', 'ann', 'value', 'select (status_changed_at = viewed_at)::text from public.my_applications()', 'true');
select t.try('P1-15', 'Ann reads her history without the shortlist step', 'ann', 'value', $$select string_agg(status, ', ' order by created_at) from public.my_application_events('{app_ann_c}')$$, 'applied, viewed');
select t.try('P1-15', 'Ann cannot read her applications table directly any more', 'ann', 'count', 'select id from public.applications', 'blocked');
select t.try('P1-15', 'Bo gets nothing from my_applications', 'bo', 'count', 'select * from public.my_applications()', '0 rows');
select t.try('P1-15', 'Bo gets nothing from Ann''s history', 'bo', 'count', $$select * from public.my_application_events('{app_ann_c}')$$, '0 rows');
select t.try('P1-15', 'clinic C gets nothing from my_applications (it is for the candidate)', 'clinic_c', 'count', 'select * from public.my_applications()', '0 rows');
select t.try('P1-15', 'a visitor cannot call my_applications', 'visitor', 'count', 'select * from public.my_applications()', 'refused');
select t.try('P1-15', 'a visitor cannot call my_application_events', 'visitor', 'count', $$select * from public.my_application_events('{app_ann_c}')$$, 'refused');

-- ---------------------------------------------------------------- P1-03: Supabase's sign up service needs Kestrel's ticket, even with the gate open
-- Anyone can send a sign up straight to Supabase with the public key. The website only issues a ticket after the bot check, the terms
-- tick and (for a clinic) the invitation code, so a sign up without one skipped those checks. A Google sign up has no ticket, so it is
-- let in without a role, and the person then chooses on the welcome page, which asks for the terms and the invitation code.
insert into t.things (name) values ('ticket_1');
insert into public.signup_tickets (ticket) select id from t.things where name = 'ticket_1';
update public.signup_gate set open = true;
select t.try('P1-03', 'gate open: a clinic sign up sent straight to Supabase with no ticket is refused', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x1@rls.test', '{"provider":"email","providers":["email"]}', '{"role":"clinic","first_name":"X"}')$$, 'refused');
select t.try('P1-03', 'gate open: a candidate sign up sent straight to Supabase with no ticket is refused', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x2@rls.test', '{"provider":"email","providers":["email"]}', '{"role":"candidate","first_name":"X"}')$$, 'refused');
select t.try('P1-03', 'gate open: a sign up with no provider named and no ticket is refused', 'sign_up_service', 'write', $$insert into auth.users (email, raw_user_meta_data) values ('x3@rls.test', '{"role":"clinic"}')$$, 'refused');
select t.try('P1-03', 'gate open: a made up ticket is refused', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x4@rls.test', '{"provider":"email"}', '{"role":"clinic","signup_ticket":"00000000-0000-4000-8000-000000000000"}')$$, 'refused');
select t.try('P1-03', 'gate open: a sign up through the website, with its ticket, goes through', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x5@rls.test', '{"provider":"email"}', '{"role":"clinic","signup_ticket":"{ticket_1}"}')$$, '1 rows');
select t.try('P1-03', 'gate open: the ticket is not kept on the account', 'sign_up_service', 'value', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x6@rls.test', '{"provider":"email"}', '{"role":"clinic","signup_ticket":"{ticket_1}"}') returning coalesce(raw_user_meta_data ->> 'signup_ticket', 'gone')$$, 'gone');
select t.try('P1-03', 'gate open: 1 ticket cannot make 2 accounts', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x7@rls.test', '{"provider":"email"}', '{"signup_ticket":"{ticket_1}"}'), ('x8@rls.test', '{"provider":"email"}', '{"signup_ticket":"{ticket_1}"}')$$, 'refused');
select t.try('P1-03', 'gate open: a Google sign up goes through without a ticket', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x9@rls.test', '{"provider":"google","providers":["google"]}', '{"full_name":"X Y"}')$$, '1 rows');
select t.try('P1-03', 'gate open: a Google sign up cannot name itself a clinic (the role is removed, so the welcome page asks)', 'sign_up_service', 'value', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x10@rls.test', '{"provider":"google"}', '{"role":"clinic","full_name":"X Y"}') returning coalesce(raw_user_meta_data ->> 'role', 'none')$$, 'none');
select t.try('P1-03', 'gate open: any other kind of sign up (a phone, say) needs a ticket', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x11@rls.test', '{"provider":"phone"}', '{"role":"clinic"}')$$, 'refused');
update public.signup_gate set open = false;
select t.try('P1-03', 'gate closed: a Google sign up is refused, as before', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x12@rls.test', '{"provider":"google"}', '{"full_name":"X Y"}')$$, 'refused');
select t.try('P1-03', 'gate closed: a sign up through the website, with its ticket, goes through, as before', 'sign_up_service', 'write', $$insert into auth.users (email, raw_app_meta_data, raw_user_meta_data) values ('x13@rls.test', '{"provider":"email"}', '{"role":"candidate","signup_ticket":"{ticket_1}"}')$$, '1 rows');
update public.signup_gate set open = true;

-- ---------------------------------------------------------------- P1-24: 1 count of emails sent today, for the website's server only
select t.try('P1-24', 'the server counts an email and gets the total back', 'server', 'value', $$select (public.count_email_send(50) ->> 'sent')$$, '1');
select t.try('P1-24', 'the warning is claimed once, when the count reaches 80%', 'server', 'value', $$select string_agg(public.count_email_send(5) ->> 'warn', ',') from generate_series(1, 6)$$, 'false,false,false,true,false,false');
select t.try('P1-24', 'a visitor cannot read the count', 'visitor', 'count', 'select * from public.email_send_counts', 'refused');
select t.try('P1-24', 'a signed in person cannot read the count', 'bo', 'count', 'select * from public.email_send_counts', 'refused');
select t.try('P1-24', 'a signed in person cannot add to the count', 'bo', 'value', $$select public.count_email_send(50)::text$$, 'refused');
select t.try('P1-24', 'a visitor cannot add to the count', 'visitor', 'value', $$select public.count_email_send(50)::text$$, 'refused');

-- ---------------------------------------------------------------- 0045: a clinic's team (owner, can view and edit, view only)
select t.try('0045', 'Edith (view and edit) sees Ann''s application to clinic C', 'clinic_edith', 'count', 'select id from public.applications', '1 rows');
select t.try('0045', 'Vic (view only) sees Ann''s application to clinic C', 'clinic_vic', 'count', 'select id from public.applications', '1 rows');
select t.try('0045', 'Vic sees its history', 'clinic_vic', 'count', 'select id from public.application_events', '3 rows');
select t.try('0045', 'Nell (a clinic account with no clinic) sees no applications', 'clinic_nell', 'count', 'select id from public.applications', 'blocked');
select t.try('0045', 'Nell sees no jobs through her own sign in', 'clinic_nell', 'count', 'select id from public.jobs', 'blocked');
select t.try('0045', 'Edith reads clinic C''s 2 jobs', 'clinic_edith', 'count', 'select * from public.jobs', '2 rows');
select t.try('0045', 'Vic reads clinic C''s 2 jobs', 'clinic_vic', 'count', 'select * from public.jobs', '2 rows');
select t.try('0045', 'Edith reads her clinic', 'clinic_edith', 'count', 'select id from public.employers', '1 rows');
select t.try('0045', 'Edith can send a job for review', 'clinic_edith', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, '1 rows');
select t.try('0045', 'Vic cannot send a job for review', 'clinic_vic', 'write', $$insert into public.jobs (employer_id, title, status) values ('{employer_c}', 'Draft', 'draft')$$, 'refused');
select t.try('0045', 'Edith can change a draft', 'clinic_edith', 'write', $$update public.jobs set title = 'Changed' where id = '{job_c_draft}'$$, '1 rows');
select t.try('0045', 'Vic cannot change a draft', 'clinic_vic', 'write', $$update public.jobs set title = 'Changed' where id = '{job_c_draft}'$$, 'blocked');
select t.try('0045', 'Edith can delete a draft', 'clinic_edith', 'write', $$delete from public.jobs where id = '{job_c_draft}'$$, '1 rows');
select t.try('0045', 'Vic cannot delete a draft', 'clinic_vic', 'write', $$delete from public.jobs where id = '{job_c_draft}'$$, 'blocked');
select t.try('0045', 'Edith cannot touch clinic D''s job', 'clinic_edith', 'write', $$update public.jobs set status = 'closed' where id = '{job_d_live}'$$, 'blocked');
select t.try('0045', 'Edith cannot change the clinic profile (owner only)', 'clinic_edith', 'write', $$update public.employers set clinic_name = 'Mine' where id = '{employer_c}'$$, 'blocked');
select t.try('0045', 'Vic cannot change the clinic profile', 'clinic_vic', 'write', $$update public.employers set clinic_name = 'Mine' where id = '{employer_c}'$$, 'blocked');
select t.try('0045', 'Edith cannot read the private alert address (owner only)', 'clinic_edith', 'count', 'select notify_email from public.employer_contacts', 'blocked');
select t.try('0045', 'Vic can add a private note', 'clinic_vic', 'write', $$insert into public.application_notes (application_id, note) values ('{app_ann_c}', 'Looks good')$$, '1 rows');
select t.try('0045', 'Nell cannot add a note', 'clinic_nell', 'write', $$insert into public.application_notes (application_id, note) values ('{app_ann_c}', 'x')$$, 'refused');
select t.try('0045', 'Vic still cannot change an application directly', 'clinic_vic', 'write', $$update public.applications set status = 'offer' where id = '{app_ann_c}'$$, 'refused');
select t.try('0045', 'Vic reads the numbers for clinic C''s jobs', 'clinic_vic', 'count', 'select * from public.job_daily_stats', '0 rows');
select t.try('0045', 'Vic cannot read templates (they are for posting)', 'clinic_vic', 'count', 'select * from public.job_templates', 'blocked');
select t.try('0045', 'the owner sees the 2 team members', 'clinic_c', 'count', 'select * from public.employer_members', '2 rows');
select t.try('0045', 'Vic sees the team too', 'clinic_vic', 'count', 'select * from public.employer_members', '2 rows');
select t.try('0045', 'clinic D sees nothing of clinic C''s team', 'clinic_d', 'count', 'select * from public.employer_members', 'blocked');
select t.try('0045', 'nobody adds a member with their own sign in, not even the owner', 'clinic_c', 'write', $$insert into public.employer_members (employer_id, user_id, level) values ('{employer_c}', '{clinic_nell}', 'edit')$$, 'refused');
select t.try('0045', 'Vic cannot raise herself to view and edit', 'clinic_vic', 'write', $$update public.employer_members set level = 'edit' where user_id = '{clinic_vic}'$$, 'refused');
select t.try('0045', 'Edith cannot remove someone', 'clinic_edith', 'write', $$delete from public.employer_members where user_id = '{clinic_vic}'$$, 'refused');
select t.try('0045', 'nobody reads invitations with their own sign in', 'clinic_c', 'count', 'select * from public.employer_invites', 'refused');
select t.try('0045', 'the admin record is for the server only', 'admin', 'count', 'select * from public.admin_actions', 'refused');
select t.try('0045', 'the server can add 2 more (5 people with the owner)', 'server', 'write', $$insert into public.employer_members (employer_id, user_id, level) values ('{employer_c}', '{clinic_m3}', 'view'), ('{employer_c}', '{clinic_m4}', 'view')$$, '2 rows');
select t.try('0045', 'a 6th person is refused', 'server', 'write', $$insert into public.employer_members (employer_id, user_id, level) values ('{employer_c}', '{clinic_m3}', 'view'), ('{employer_c}', '{clinic_m4}', 'view'), ('{employer_c}', '{clinic_m5}', 'view')$$, 'refused');
select t.try('0047', 'the owner of a clinic cannot be on its own team', 'server', 'write', $$insert into public.employer_members (employer_id, user_id, level) values ('{employer_c}', '{clinic_c}', 'view')$$, 'refused');
select t.try('0047', 'the owner of another clinic can join clinic C', 'server', 'write', $$insert into public.employer_members (employer_id, user_id, level) values ('{employer_c}', '{clinic_d}', 'view')$$, '1 rows');
select t.try('0047', 'a person can be on 2 locations'' teams', 'server', 'write', $$insert into public.employer_members (employer_id, user_id, level) values ('{employer_d}', '{clinic_vic}', 'view')$$, '1 rows');
select t.try('0047', 'a team member cannot be made the owner of the location they are on', 'server', 'write', $$update public.employers set owner_id = '{clinic_vic}' where id = '{employer_c}'$$, 'refused');
select t.try('0047', 'but may own a clinic of their own', 'clinic_vic', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) values ('{clinic_vic}', 'Vic Eye Care', 'independent', 'Ontario', 'Guelph')$$, '1 rows');
select t.try('0045', 'the database knows Vic as view only', 'clinic_vic', 'value', $$select public.employer_level('{employer_c}')$$, 'view');
select t.try('0045', 'and Edith as view and edit', 'clinic_edith', 'value', $$select public.employer_level('{employer_c}')$$, 'edit');
select t.try('0045', 'and the owner as owner', 'clinic_c', 'value', $$select public.employer_level('{employer_c}')$$, 'owner');
select t.try('0045', 'and Nell as nothing', 'clinic_nell', 'value', $$select public.employer_level('{employer_c}')$$, '(nothing)');
select t.try('0045', 'a visitor cannot ask', 'visitor', 'value', $$select public.employer_level('{employer_c}')$$, 'refused');

-- ---------------------------------------------------------------- 0046: help requests and feedback are for the website's server only
select t.try('0046', 'a visitor cannot read help requests', 'visitor', 'count', 'select * from public.support_requests', 'refused');
select t.try('0046', 'a clinic cannot read help requests with its own sign in', 'clinic_c', 'count', 'select * from public.support_requests', 'refused');
select t.try('0046', 'a clinic cannot give Kestrel access by writing a request itself', 'clinic_c', 'write', $$insert into public.support_requests (user_id, employer_id, kind, message, access_until, access_text) values ('{clinic_c}', '{employer_c}', 'help', 'Please help me', now() + interval '7 days', 'x')$$, 'refused');
select t.try('0046', 'the admin cannot read them with their own sign in either', 'admin', 'count', 'select * from public.support_requests', 'refused');
select t.try('0046', 'the server records a help request with access', 'server', 'write', $$insert into public.support_requests (user_id, employer_id, kind, reason, message, access_until, access_text) values ('{clinic_c}', '{employer_c}', 'help', 'team', 'Cannot invite my manager', now() + interval '7 days', 'I allow Kestrel')$$, '1 rows');
select t.try('0046', 'access can only come with a help request from a clinic', 'server', 'write', $$insert into public.support_requests (user_id, kind, message, access_until, access_text) values ('{ann}', 'bug', 'The page is slow', now() + interval '7 days', 'x')$$, 'refused');
select t.try('0046', 'the server records feedback from a candidate', 'server', 'write', $$insert into public.support_requests (user_id, kind, message) values ('{ann}', 'idea', 'Let me save searches')$$, '1 rows');

-- ---------------------------------------------------------------- 0047: several locations under 1 owner
select t.try('0047', 'an owner can add a second location', 'clinic_c', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) values ('{clinic_c}', 'Clinic C West', 'independent', 'Ontario', 'Kitchener')$$, '1 rows');
select t.try('0047', 'nobody adds a location for someone else', 'clinic_c', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) values ('{clinic_d}', 'Not mine', 'independent', 'Ontario', 'Guelph')$$, 'refused');
select t.try('0047', 'a candidate still cannot create a clinic', 'ann', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) values ('{ann}', 'Fake', 'independent', 'Ontario', 'Guelph')$$, 'refused');
select t.try('0047', 'the 26th location is refused', 'server', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) select '{clinic_d}', 'Location ' || n, 'corporate', 'Alberta', 'Red Deer' from generate_series(1, 25) n$$, 'refused');
select t.try('0047', '25 locations are fine', 'server', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) select '{clinic_d}', 'Location ' || n, 'corporate', 'Alberta', 'Red Deer' from generate_series(1, 24) n$$, '24 rows');
select t.try('0047', 'an invitation can cover more locations', 'server', 'value', $$select coalesce(array_length(also_employer_ids, 1), 0)::text from public.employer_invites limit 1$$, '(nothing)');

-- ---------------------------------------------------------------- 0048: job payments (a card saved at submission, charged at approval)
select t.try('0048', 'the server records a saved card for a job', 'server', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status, stripe_payment_method_id) values (null, '{employer_c}', 'Optician', 'Clinic C', 'opticians', 7900, 'card_saved', 'pm_test')$$, '1 rows');
select t.try('0048', 'the same job cannot have 2 payments in play (no double charge)', 'server', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status) values ('{job_c_live}', '{employer_c}', 'Optician', 'Clinic C', 'opticians', 7900, 'awaiting_card')$$, 'refused');
select t.try('0048', 'a failed payment does not block a new card for the same job', 'server', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status) values ('{job_d_live}', '{employer_d}', 'Optician', 'Clinic D', 'opticians', 7900, 'failed')$$, '1 rows');
select t.try('0048', 'a price below zero is refused', 'server', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status) values (null, '{employer_c}', 'Optician', 'Clinic C', 'opticians', -1, 'failed')$$, 'refused');
select t.try('0048', 'the owner reads the status of their own 2 payments', 'clinic_c', 'count', 'select id, status, amount_cents from public.job_payments', '2 rows');
select t.try('0048', 'a team member with view and edit reads them too', 'clinic_edith', 'count', 'select id, status from public.job_payments', '2 rows');
select t.try('0048', 'another clinic reads only its own', 'clinic_d', 'count', 'select id from public.job_payments', '1 rows');
select t.try('0048', 'the Stripe card is never readable by a clinic', 'clinic_c', 'count', 'select stripe_payment_method_id from public.job_payments', 'refused');
select t.try('0048', 'the Stripe payment id is never readable by a clinic', 'clinic_c', 'count', 'select stripe_payment_intent_id from public.job_payments', 'refused');
select t.try('0048', 'a clinic cannot add a payment of its own', 'clinic_c', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status) values (null, '{employer_c}', 'Optician', 'Clinic C', 'opticians', 0, 'free_launch')$$, 'refused');
select t.try('0048', 'a clinic cannot change what it was charged', 'clinic_c', 'write', $$update public.job_payments set amount_cents = 0$$, 'refused');
select t.try('0048', 'a clinic cannot delete a payment record', 'clinic_c', 'write', $$delete from public.job_payments$$, 'refused');
select t.try('0048', 'a candidate reads none of them', 'ann', 'count', 'select id from public.job_payments', '0 rows');
select t.try('0048', 'a visitor cannot read them', 'visitor', 'count', 'select id from public.job_payments', 'refused');
select t.try('0048', 'which Stripe customer a clinic is stays on the server', 'clinic_c', 'count', 'select * from public.employer_billing', 'refused');
select t.try('0048', 'a visitor cannot read the billing table', 'visitor', 'count', 'select * from public.employer_billing', 'refused');
select t.try('0048', 'the server links a clinic to a Stripe customer', 'server', 'write', $$insert into public.employer_billing (employer_id, stripe_customer_id) values ('{employer_c}', 'cus_test')$$, '1 rows');
select t.try('0048', 'a clinic is 1 Stripe customer only', 'server', 'write', $$insert into public.employer_billing (employer_id, stripe_customer_id) values ('{employer_c}', 'cus_a'), ('{employer_c}', 'cus_b')$$, 'refused');
select t.try('0048', 'the payment record outlives the job (the link is cleared when a job is deleted)', 'server', 'value', $$select confdeltype::text from pg_constraint where conrelid = 'public.job_payments'::regclass and confrelid = 'public.jobs'::regclass$$, 'n');

-- ---------------------------------------------------------------- 0049: the notes log for each job is for the website's server only
select t.try('0049', 'the server adds a note to a job', 'server', 'write', $$insert into public.job_activity (job_id, actor, text, detail) values ('{job_c_live}', 'admin', 'Approved', 'x')$$, '1 rows');
select t.try('0049', 'a note must say who made it (system, admin or clinic)', 'server', 'write', $$insert into public.job_activity (job_id, actor, text) values ('{job_c_live}', 'stranger', 'x')$$, 'refused');
select t.try('0049', 'a note belongs to a real job', 'server', 'write', $$insert into public.job_activity (job_id, actor, text) values ('00000000-0000-0000-0000-000000000000', 'system', 'x')$$, 'refused');
select t.try('0049', 'a clinic cannot read the notes log with its own sign in', 'clinic_c', 'count', 'select * from public.job_activity', 'refused');
select t.try('0049', 'a candidate cannot read it', 'ann', 'count', 'select * from public.job_activity', 'refused');
select t.try('0049', 'a visitor cannot read it', 'visitor', 'count', 'select * from public.job_activity', 'refused');
select t.try('0049', 'the admin cannot read it with their own sign in either (the server does)', 'admin', 'count', 'select * from public.job_activity', 'refused');
select t.try('0049', 'a clinic cannot write a note', 'clinic_c', 'write', $$insert into public.job_activity (job_id, actor, text) values ('{job_c_live}', 'clinic', 'x')$$, 'refused');
select t.try('0049', 'the notes go when their job is deleted', 'server', 'value', $$select confdeltype::text from pg_constraint where conrelid = 'public.job_activity'::regclass and confrelid = 'public.jobs'::regclass$$, 'c');

-- ---------------------------------------------------------------- 0050: invoice links on payments
select t.try('0050', 'the server saves the invoice for a payment', 'server', 'write', $$update public.job_payments set stripe_invoice_id = 'in_test', invoice_number = 'KEST-0001', invoice_url = 'https://invoice.example/x', invoice_pdf_url = 'https://invoice.example/x.pdf' where status = 'charged'$$, '1 rows');
select t.try('0050', 'a clinic reads the number and links for its own payments', 'clinic_c', 'count', 'select invoice_number, invoice_url, invoice_pdf_url from public.job_payments', '2 rows');
select t.try('0050', 'a clinic never reads the Stripe invoice id', 'clinic_c', 'count', 'select stripe_invoice_id from public.job_payments', 'refused');
select t.try('0050', 'another clinic reads only its own invoice links', 'clinic_d', 'count', 'select invoice_url from public.job_payments', '1 rows');
select t.try('0050', 'a clinic cannot change an invoice link', 'clinic_c', 'write', $$update public.job_payments set invoice_url = 'https://evil.example'$$, 'refused');
select t.try('0050', 'a visitor cannot read invoice links', 'visitor', 'count', 'select invoice_url from public.job_payments', 'refused');

-- ---------------------------------------------------------------- 0051: passes
select t.try('0051', 'the owner reads the plan and status of its own pass', 'clinic_c', 'count', 'select plan, status, current_period_end, cancel_at_period_end from public.location_passes', '1 rows');
select t.try('0051', 'a team member with view and edit reads it too', 'clinic_edith', 'count', 'select plan, status from public.location_passes', '1 rows');
select t.try('0051', 'another clinic reads no pass of this one', 'clinic_d', 'count', 'select plan from public.location_passes', '0 rows');
select t.try('0051', 'a clinic never reads the Stripe subscription', 'clinic_c', 'count', 'select stripe_subscription_id from public.location_passes', 'refused');
select t.try('0051', 'a clinic never reads the saved card reference on a pass', 'clinic_c', 'count', 'select stripe_payment_method_id from public.location_passes', 'refused');
select t.try('0051', 'a clinic cannot give itself a pass', 'clinic_d', 'write', $$insert into public.location_passes (employer_id, plan, status) values ('{employer_d}', 'clinic_pass_plus', 'active')$$, 'refused');
select t.try('0051', 'a clinic cannot change the status of its pass', 'clinic_c', 'write', $$update public.location_passes set status = 'active', plan = 'clinic_pass_plus'$$, 'refused');
select t.try('0051', 'a candidate reads no pass', 'ann', 'count', 'select plan from public.location_passes', '0 rows');
select t.try('0051', 'a visitor cannot read passes', 'visitor', 'count', 'select plan from public.location_passes', 'refused');
select t.try('0051', 'a location cannot have 2 active passes', 'server', 'write', $$insert into public.location_passes (employer_id, plan, status) values ('{employer_c}', 'clinic_pass_plus', 'active')$$, 'refused');
select t.try('0051', 'an unfinished checkout does not block a pass', 'server', 'write', $$insert into public.location_passes (employer_id, plan, status) values ('{employer_c}', 'clinic_pass_plus', 'incomplete')$$, '1 rows');
select t.try('0051', 'a pass must be 1 of the 2 plans', 'server', 'write', $$insert into public.location_passes (employer_id, plan, status) values ('{employer_d}', 'free_forever', 'active')$$, 'refused');
select t.try('0051', 'a job covered by a pass is a payment status', 'server', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status) values (null, '{employer_d}', 'Optician', 'Clinic D', 'opticians', 0, 'covered_by_pass')$$, '1 rows');
select t.try('0051', 'a covered job still cannot have 2 payments in play', 'server', 'write', $$insert into public.job_payments (job_id, employer_id, job_title, clinic_name, band, amount_cents, status) values ('{job_c_live}', '{employer_c}', 'Optician', 'Clinic C', 'opticians', 0, 'covered_by_pass')$$, 'refused');

-- ---------------------------------------------------------------- 0052: Founding clinics
select t.try('0052', 'the first clinic takes place 1', 'server', 'value', $$select public.claim_founding_place('{employer_c}')::text$$, '1');
select t.try('0052', 'a clinic that already has a place gets the same one back', 'server', 'value', $$select (public.claim_founding_place('{employer_c}') + public.claim_founding_place('{employer_c}'))::text$$, '2');
select t.try('0052', 'places are given in order and each clinic counts once', 'server', 'value', $$select (public.claim_founding_place('{employer_c}')::text || ',' || public.claim_founding_place('{employer_d}')::text)$$, '1,2');
select t.try('0052', 'when all the places are taken the next clinic gets none', 'server', 'value', $$select coalesce(public.claim_founding_place('{employer_d}', 0)::text, 'none')$$, 'none');
select t.try('0052', 'a clinic cannot take a founding place itself', 'clinic_d', 'value', $$select public.claim_founding_place('{employer_d}')::text$$, 'refused');
select t.try('0052', 'a visitor cannot take a founding place', 'visitor', 'value', $$select public.claim_founding_place('{employer_d}')::text$$, 'refused');
select t.try('0052', 'a clinic cannot read the founding list with its own sign in', 'clinic_c', 'count', 'select * from public.founding_clinics', 'refused');
select t.try('0052', 'a visitor cannot read the founding list', 'visitor', 'count', 'select * from public.founding_clinics', 'refused');
select t.try('0052', 'a clinic cannot add itself to the list', 'clinic_d', 'write', $$insert into public.founding_clinics (employer_id, founding_number) values ('{employer_d}', 7)$$, 'refused');
select t.try('0052', 'a number outside 1 to 50 is refused', 'server', 'write', $$insert into public.founding_clinics (employer_id, founding_number) values ('{employer_d}', 51)$$, 'refused');
select t.try('0052', 'a clinic reads whether its pass is a founding pass and its lock date', 'clinic_c', 'count', 'select founding, price_locked_until from public.location_passes', '1 rows');
select t.try('0052', 'a clinic never reads the Stripe schedule on its pass', 'clinic_c', 'count', 'select stripe_schedule_id from public.location_passes', 'refused');
select t.try('0052', 'a clinic cannot lock its own price', 'clinic_c', 'write', $$update public.location_passes set founding = true, price_locked_until = now() + interval '5 years'$$, 'refused');

-- ---------------------------------------------------------------- 0053: job headline (public, like the title)
select t.try('0053', 'a visitor reads the headline column on a live job', 'visitor', 'count', 'select headline from public.jobs', 'not refused');
select t.try('0053', 'a clinic can set a headline on its own draft job', 'clinic_c', 'write', $$update public.jobs set headline = 'A friendly team' where id = '{job_c_draft}'$$, '1 rows');
select t.try('0053', 'a clinic cannot set a headline on another clinic''s job', 'clinic_d', 'write', $$update public.jobs set headline = 'Not mine' where id = '{job_c_draft}'$$, 'blocked');

-- ---------------------------------------------------------------- 0054: social links (clinic links public, a candidate's LinkedIn private)
select t.try('0054', 'a visitor reads a clinic''s social links', 'visitor', 'count', 'select social_linkedin from public.employers', 'not refused');
select t.try('0054', 'a clinic can add its own social link', 'clinic_c', 'write', $$update public.employers set social_instagram = 'https://www.instagram.com/clinicc' where id = '{employer_c}'$$, '1 rows');
select t.try('0054', 'a clinic cannot change another clinic''s social link', 'clinic_d', 'write', $$update public.employers set social_instagram = 'https://www.instagram.com/stolen' where id = '{employer_c}'$$, 'blocked');
select t.try('0054', 'a visitor cannot read a candidate''s LinkedIn', 'visitor', 'count', 'select linkedin_url from public.candidate_profiles', 'blocked');
select t.try('0054', 'a clinic cannot read a candidate''s LinkedIn with its own sign in', 'clinic_c', 'count', 'select linkedin_url from public.candidate_profiles', 'blocked');
select t.try('0054', 'Bo cannot read Ann''s LinkedIn', 'bo', 'count', $$select linkedin_url from public.candidate_profiles where user_id = '{ann}'$$, 'blocked');
select t.try('0054', 'Ann can save her own LinkedIn', 'ann', 'write', $$update public.candidate_profiles set linkedin_url = 'https://www.linkedin.com/in/ann' where user_id = '{ann}'$$, '1 rows');
select t.try('0054', 'Bo cannot change Ann''s LinkedIn', 'bo', 'write', $$update public.candidate_profiles set linkedin_url = 'https://www.linkedin.com/in/stolen' where user_id = '{ann}'$$, 'blocked');

-- ---------------------------------------------------------------- 0055: interest in clinics not on Kestrel (server only)
select t.try('0055', 'the server saves that a candidate is interested', 'server', 'write', $$insert into public.employer_interest (candidate_id, clinic_name, town, name_key) values ('{ann}', 'Brightview Optical', 'Guelph', 'brightview optical|guelph')$$, '1 rows');
select t.try('0055', 'the same candidate cannot ask about the same clinic twice', 'server', 'write', $$insert into public.employer_interest (candidate_id, clinic_name, name_key) values ('{ann}', 'A', 'dup|'), ('{ann}', 'B', 'dup|')$$, 'refused');
select t.try('0055', 'a clinic name must be 2 to 120 characters', 'server', 'write', $$insert into public.employer_interest (candidate_id, clinic_name, name_key) values ('{ann}', 'X', 'x|')$$, 'refused');
select t.try('0055', 'a candidate cannot read the list with her own sign in', 'ann', 'count', 'select * from public.employer_interest', 'refused');
select t.try('0055', 'a candidate cannot write to the list herself', 'ann', 'write', $$insert into public.employer_interest (candidate_id, clinic_name, name_key) values ('{ann}', 'Mine', 'mine|')$$, 'refused');
select t.try('0055', 'a clinic cannot read the list', 'clinic_c', 'count', 'select * from public.employer_interest', 'refused');
select t.try('0055', 'a visitor cannot read the list', 'visitor', 'count', 'select * from public.employer_interest', 'refused');
select t.try('0055', 'the admin cannot read it with their own sign in either (the server does)', 'admin', 'count', 'select * from public.employer_interest', 'refused');
select t.try('0055', 'a candidate''s interest goes with her account', 'server', 'value', $$select confdeltype::text from pg_constraint where conrelid = 'public.employer_interest'::regclass and contype = 'f'$$, 'c');

-- ---------------------------------------------------------------- 0056: a candidate's registration number (private)
select t.try('0056', 'Ann can save her own registration number', 'ann', 'write', $$update public.candidate_profiles set licence_province = 'Alberta', licence_number = '02723', licence_does = array['eyeglasses'], licence_not_yet = false where user_id = '{ann}'$$, '1 rows');
select t.try('0056', 'Ann reads her own registration number', 'ann', 'count', 'select licence_number from public.candidate_profiles', '1 rows');
select t.try('0056', 'Bo cannot read Ann''s registration number', 'bo', 'count', $$select licence_number from public.candidate_profiles where user_id = '{ann}'$$, 'blocked');
select t.try('0056', 'Bo cannot change Ann''s registration number', 'bo', 'write', $$update public.candidate_profiles set licence_number = '99999' where user_id = '{ann}'$$, 'blocked');
select t.try('0056', 'a clinic cannot read any registration number with its own sign in', 'clinic_c', 'count', 'select licence_number from public.candidate_profiles', 'blocked');
select t.try('0056', 'a visitor cannot read a registration number', 'visitor', 'count', 'select licence_number from public.candidate_profiles', 'blocked');
select t.try('0056', 'a visitor cannot write a registration number', 'visitor', 'write', $$update public.candidate_profiles set licence_number = '1' where user_id = '{ann}'$$, 'refused');
select t.try('0056', 'a registration number over 20 characters is refused', 'ann', 'write', $$update public.candidate_profiles set licence_number = repeat('1', 21) where user_id = '{ann}'$$, 'refused');
select t.try('0056', 'a clinic reaches a number only through an application the candidate sent (it is in the application, not the profile)', 'clinic_c', 'count', 'select applicant from public.applications', '1 rows');

-- ---------------------------------------------------------------- 0057: following a clinic or company (server only)
select t.try('0057', 'the server saves that a candidate follows a clinic', 'server', 'write', $$insert into public.employer_follows (user_id, employer_id) values ('{ann}', '{employer_c}')$$, '1 rows');
select t.try('0057', 'a candidate cannot follow the same clinic twice', 'server', 'write', $$insert into public.employer_follows (user_id, employer_id) values ('{ann}', '{employer_c}'), ('{ann}', '{employer_c}')$$, 'refused');
select t.try('0057', 'a follow must be a real clinic', 'server', 'write', $$insert into public.employer_follows (user_id, employer_id) values ('{ann}', '00000000-0000-0000-0000-000000000000')$$, 'refused');
select t.try('0057', 'a candidate cannot read follows with her own sign in', 'ann', 'count', 'select * from public.employer_follows', 'refused');
select t.try('0057', 'a candidate cannot follow a clinic herself', 'ann', 'write', $$insert into public.employer_follows (user_id, employer_id) values ('{ann}', '{employer_c}')$$, 'refused');
select t.try('0057', 'a clinic cannot see who follows it', 'clinic_c', 'count', 'select * from public.employer_follows', 'refused');
select t.try('0057', 'a visitor cannot read follows', 'visitor', 'count', 'select * from public.employer_follows', 'refused');
select t.try('0057', 'the admin cannot read follows with their own sign in either (the server does)', 'admin', 'count', 'select * from public.employer_follows', 'refused');
select t.try('0057', 'a follow goes when the candidate or the clinic goes', 'server', 'value', $$select string_agg(confdeltype::text, ',' order by confdeltype::text) from pg_constraint where conrelid = 'public.employer_follows'::regclass and contype = 'f'$$, 'c,c');

-- ---------------------------------------------------------------- 0058: told when a clinic they asked about joins (server only)
select t.try('0058', 'the server records that a candidate was told a clinic joined', 'server', 'write', $$update public.employer_interest set notified_at = now(), notified_employer_id = '{employer_c}'$$, 'not refused');
select t.try('0058', 'a candidate cannot read who was told', 'ann', 'count', 'select notified_at from public.employer_interest', 'refused');
select t.try('0058', 'a candidate cannot mark herself as told', 'ann', 'write', $$update public.employer_interest set notified_at = now()$$, 'refused');
select t.try('0058', 'a clinic cannot read who was told', 'clinic_c', 'count', 'select notified_employer_id from public.employer_interest', 'refused');
select t.try('0058', 'a visitor cannot read who was told', 'visitor', 'count', 'select notified_at from public.employer_interest', 'refused');
select t.try('0058', 'a deleted clinic does not delete the candidate''s request', 'server', 'value', $$select confdeltype::text from pg_constraint where conrelid = 'public.employer_interest'::regclass and confrelid = 'public.employers'::regclass$$, 'n');

-- ---------------------------------------------------------------- 0059: saved jobs (server only)
select t.try('0059', 'the server saves a job for a candidate', 'server', 'write', $$insert into public.saved_jobs (user_id, job_id) values ('{ann}', '{job_c_live}')$$, '1 rows');
select t.try('0059', 'a candidate cannot save the same job twice', 'server', 'write', $$insert into public.saved_jobs (user_id, job_id) values ('{ann}', '{job_c_live}'), ('{ann}', '{job_c_live}')$$, 'refused');
select t.try('0059', 'a saved job must be a real job', 'server', 'write', $$insert into public.saved_jobs (user_id, job_id) values ('{ann}', '00000000-0000-0000-0000-000000000000')$$, 'refused');
select t.try('0059', 'a candidate cannot read saved jobs with her own sign in', 'ann', 'count', 'select * from public.saved_jobs', 'refused');
select t.try('0059', 'a candidate cannot save a job herself', 'ann', 'write', $$insert into public.saved_jobs (user_id, job_id) values ('{ann}', '{job_c_live}')$$, 'refused');
select t.try('0059', 'a clinic cannot see who saved its job', 'clinic_c', 'count', 'select * from public.saved_jobs', 'refused');
select t.try('0059', 'a visitor cannot read saved jobs', 'visitor', 'count', 'select * from public.saved_jobs', 'refused');
select t.try('0059', 'the admin cannot read saved jobs with their own sign in either (the server does)', 'admin', 'count', 'select * from public.saved_jobs', 'refused');
select t.try('0059', 'a saved job goes when the candidate or the job goes', 'server', 'value', $$select string_agg(confdeltype::text, ',' order by confdeltype::text) from pg_constraint where conrelid = 'public.saved_jobs'::regclass and contype = 'f'$$, 'c,c');

-- ---------------------------------------------------------------- 0061: renewed jobs and the free second chance
select t.try('0061', 'a visitor can read the sort date of a job', 'visitor', 'count', 'select sort_at from public.jobs', 'not refused');
select t.try('0061', 'extending a job moves its sort date past the date it went live', 'server', 'value', $$with u as (update public.jobs set last_extended_at = now() + interval '1 day' where id = '{job_c_live}' returning sort_at, posted_at) select (sort_at > posted_at)::text from u$$, 'true');
select t.try('0061', 'nobody can write the sort date, it is worked out by the database', 'server', 'write', $$update public.jobs set sort_at = now() where id = '{job_c_live}'$$, 'refused');
select t.try('0061', 'a visitor cannot read which jobs are free second chances', 'visitor', 'count', 'select free_repost_of from public.jobs', 'refused');
select t.try('0061', 'a clinic cannot mark its own job as a free second chance', 'clinic_c', 'write', $$update public.jobs set free_repost_of = '{job_c_live}' where id = '{job_c_draft}'$$, 'refused');
select t.try('0061', 'a clinic cannot add a job already marked as a free second chance', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, free_repost_of) values ('{employer_c}', 'Optician', '{job_c_live}')$$, 'refused');
select t.try('0061', 'the server marks a job as the free second chance for an older one', 'server', 'write', $$update public.jobs set free_repost_of = '{job_c_live}' where id = '{job_c_draft}'$$, '1 rows');
select t.try('0061', 'an older job can have only 1 free second chance', 'server', 'value', $$select count(*)::text from pg_indexes where schemaname = 'public' and indexname = 'jobs_one_free_repost' and indexdef like '%UNIQUE%'$$, '1');
select t.try('0059', 'a candidate cannot read or change when she was reminded', 'ann', 'write', $$update public.saved_jobs set reminded_at = now()$$, 'refused');
select t.try('0059', 'the server records that a candidate was reminded a saved job is closing', 'server', 'write', $$update public.saved_jobs set reminded_at = now()$$, 'not refused');

-- ---------------------------------------------------------------- 0060: Canada only places
select t.try('0060', 'a clinic cannot send a job in Texas for review', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Texas', 'Austin', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, 'refused');
select t.try('0060', 'a clinic cannot even save a draft job in Texas', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Texas', 'Austin', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'draft')$$, 'refused');
select t.try('0060', 'a clinic cannot misspell a province to get round it', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontaro', 'Guelph', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'draft')$$, 'refused');
select t.try('0060', 'a clinic can still save a draft job in a Canadian province', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'draft')$$, '1 rows');
select t.try('0060', 'an early draft with no province is still allowed', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, status) values ('{employer_c}', 'Optician', 'draft')$$, '1 rows');
select t.try('0060', 'even the server cannot move a job outside Canada', 'server', 'write', $$update public.jobs set province = 'Texas' where id = '{job_c_live}'$$, 'refused');
select t.try('0060', 'a clinic cannot move its profile outside Canada', 'clinic_c', 'write', $$update public.employers set province = 'Texas' where id = '{employer_c}'$$, 'refused');
select t.try('0060', 'a clinic cannot create a second location outside Canada', 'clinic_c', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city) values ('{clinic_c}', 'Second', 'independent', 'Texas', 'Austin')$$, 'refused');
select t.try('0060', 'a clinic profile can still be in any of the 13 provinces and territories, Quebec included', 'clinic_c', 'write', $$update public.employers set province = 'Quebec' where id = '{employer_c}'$$, '1 rows');
select t.try('0060', 'and back to Ontario', 'clinic_c', 'write', $$update public.employers set province = 'Ontario' where id = '{employer_c}'$$, '1 rows');
select t.try('0060', 'the Quebec job rule still stands beside it', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Quebec', 'Gatineau', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'in_review')$$, 'refused');

-- ---------------------------------------------------------------- 0062: a clinic's public page address (the server alone writes it)
select t.try('0062', 'a visitor cannot read the saved page addresses', 'visitor', 'count', 'select public_slug from public.employers', 'refused');
select t.try('0062', 'a clinic cannot choose its own page address', 'clinic_c', 'write', $$update public.employers set public_slug = 'my-own-address' where id = '{employer_c}'$$, 'refused');
select t.try('0062', 'a clinic cannot create a second location with a page address already chosen', 'clinic_c', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city, public_slug) values ('{clinic_c}', 'Second', 'independent', 'Ontario', 'Guelph', 'second-guelph')$$, 'refused');
select t.try('0062', 'a candidate cannot set one either', 'ann', 'write', $$update public.employers set public_slug = 'nope'$$, 'refused');
select t.try('0062', 'the website saves a clinic page address', 'server', 'write', $$update public.employers set public_slug = 'clinic-c-guelph' where id = '{employer_c}'$$, '1 rows');
select t.try('0062', 'no 2 clinics can share a page address', 'server', 'write', $$update public.employers set public_slug = 'the-same-address' where id in ('{employer_c}', '{employer_d}')$$, 'refused');
select t.try('0062', 'an address is lowercase letters and numbers joined by single hyphens', 'server', 'write', $$update public.employers set public_slug = 'Bad Address!' where id = '{employer_d}'$$, 'refused');
select t.try('0062', 'no double hyphens or leading hyphens', 'server', 'write', $$update public.employers set public_slug = '-bad--address' where id = '{employer_d}'$$, 'refused');
select t.try('0062', 'a clinic with no saved address yet is fine (before its page is published)', 'server', 'write', $$update public.employers set public_slug = null where id = '{employer_d}'$$, '1 rows');
select t.try('0062', 'a clinic can still read its own row', 'clinic_c', 'count', $$select id from public.employers where id = '{employer_c}'$$, '1 rows');

-- ---------------------------------------------------------------- 0063: a clinic's own record of jobs listed (the database alone writes it)
select t.try('0063', 'a visitor cannot read the listing record', 'visitor', 'count', 'select jobs_listed_count from public.employers', 'refused');
select t.try('0063', 'a clinic cannot change its own count', 'clinic_c', 'write', $$update public.employers set jobs_listed_count = 99 where id = '{employer_c}'$$, 'refused');
select t.try('0063', 'a clinic cannot change its own last listed date', 'clinic_c', 'write', $$update public.employers set last_job_listed_at = now() where id = '{employer_c}'$$, 'refused');
select t.try('0063', 'a clinic cannot create a clinic with a count already chosen', 'clinic_c', 'write', $$insert into public.employers (owner_id, clinic_name, practice_type, province, city, jobs_listed_count) values ('{clinic_c}', 'Second', 'independent', 'Ontario', 'Guelph', 50)$$, 'refused');
select t.try('0063', 'the count can never be negative', 'server', 'write', $$update public.employers set jobs_listed_count = -1 where id = '{employer_c}'$$, 'refused');
select t.try('0063', 'a clinic can still read its own row, count included', 'clinic_c', 'count', $$select jobs_listed_count from public.employers where id = '{employer_c}'$$, '1 rows');
select t.try('0063', 'the fixture clinic with a live job already has a record', 'server', 'value', $$select (jobs_listed_count >= 1 and last_job_listed_at is not null)::text from public.employers where id = '{employer_c}'$$, 'true');
select t.try('0063', 'a job going live adds 1 to its clinic''s count, and deleting it never takes it back', 'server', 'write', $do$do $body$ declare before_n int; mid_n int; after_n int; jid uuid; begin
  select jobs_listed_count into before_n from public.employers where id = '{employer_c}';
  insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status, posted_at, expires_at) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 50000, 60000, true, false, 'A made up job used only by the access tests in scripts/dev.', 'live', now(), now() + interval '30 days') returning id into jid;
  select jobs_listed_count into mid_n from public.employers where id = '{employer_c}';
  if mid_n <> before_n + 1 then raise exception 'count did not go up by 1 (% to %)', before_n, mid_n; end if;
  delete from public.jobs where id = jid;
  select jobs_listed_count into after_n from public.employers where id = '{employer_c}';
  if after_n <> mid_n then raise exception 'deleting the job changed the count (% to %)', mid_n, after_n; end if;
end $body$$do$, 'not refused');
select t.try('0063', 'extending a job never counts it again', 'server', 'write', $do$do $body$ declare before_n int; after_n int; begin
  select jobs_listed_count into before_n from public.employers where id = '{employer_c}';
  update public.jobs set last_extended_at = now(), expires_at = now() + interval '60 days' where id = '{job_c_live}';
  select jobs_listed_count into after_n from public.employers where id = '{employer_c}';
  if after_n <> before_n then raise exception 'extending changed the count (% to %)', before_n, after_n; end if;
end $body$$do$, 'not refused');
select t.try('0063', 'a draft that has never been live does not count', 'server', 'write', $do$do $body$ declare before_n int; after_n int; begin
  select jobs_listed_count into before_n from public.employers where id = '{employer_c}';
  insert into public.jobs (employer_id, title, status) values ('{employer_c}', 'Optician', 'draft');
  select jobs_listed_count into after_n from public.employers where id = '{employer_c}';
  if after_n <> before_n then raise exception 'a draft changed the count (% to %)', before_n, after_n; end if;
end $body$$do$, 'not refused');

-- ---------------------------------------------------------------- 0064: when a job ended, and anonymous pay kept by year (the database alone writes them)
select t.try('0064', 'a visitor cannot read when a job ended', 'visitor', 'count', 'select ended_at from public.jobs', 'refused');
select t.try('0064', 'a clinic cannot set an ended date', 'clinic_c', 'write', $$update public.jobs set ended_at = now() where id = '{job_c_draft}'$$, 'refused');
select t.try('0064', 'a visitor cannot read the pay history', 'visitor', 'count', 'select * from public.pay_history', 'refused');
select t.try('0064', 'a clinic cannot read the pay history', 'clinic_c', 'count', 'select * from public.pay_history', 'refused');
select t.try('0064', 'a candidate cannot read the pay history', 'ann', 'count', 'select * from public.pay_history', 'refused');
select t.try('0064', 'a clinic cannot write the pay history', 'clinic_c', 'write', $$insert into public.pay_history (year, role_category, province, pay_period, pay_min, pay_max, source_key) values (2026, 'Optician', 'Ontario', 'year', 1, 2, 'x')$$, 'refused');
select t.try('0064', 'a job that expires gets its due date as its ended date', 'server', 'write', $do$do $body$ declare e timestamptz; d timestamptz; begin
  select expires_at into d from public.jobs where id = '{job_c_live}';
  update public.jobs set status = 'expired' where id = '{job_c_live}';
  select ended_at into e from public.jobs where id = '{job_c_live}';
  if e is null or e > now() or abs(extract(epoch from (e - least(d, now())))) > 1 then raise exception 'wrong ended date (%)', e; end if;
end $body$$do$, 'not refused');
select t.try('0064', 'a job that goes live again loses its ended date, so the 2 years start again', 'server', 'write', $do$do $body$ declare e timestamptz; begin
  update public.jobs set status = 'expired' where id = '{job_c_live}';
  update public.jobs set status = 'live', expires_at = now() + interval '30 days' where id = '{job_c_live}';
  select ended_at into e from public.jobs where id = '{job_c_live}';
  if e is not null then raise exception 'ended date was not cleared (%)', e; end if;
end $body$$do$, 'not refused');
select t.try('0064', 'a job a clinic closes gets today as its ended date', 'server', 'write', $do$do $body$ declare e timestamptz; begin
  update public.jobs set status = 'closed' where id = '{job_c_live}';
  select ended_at into e from public.jobs where id = '{job_c_live}';
  if e is null or abs(extract(epoch from (now() - e))) > 5 then raise exception 'wrong ended date (%)', e; end if;
end $body$$do$, 'not refused');
select t.try('0064', 'deleting a published job keeps its pay by year, with nothing that names the clinic or the job', 'server', 'write', $do$do $body$ declare n int; r record; begin
  delete from public.jobs where id = '{job_c_live}';
  select count(*) into n from public.pay_history where role_category = 'Optician' and province = 'Ontario' and pay_min = 50000 and pay_max = 60000;
  if n <> 1 then raise exception 'pay was not kept (% rows)', n; end if;
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pay_history' and column_name in ('job_id', 'employer_id', 'title', 'description', 'city')) then raise exception 'pay_history names a clinic, a job or a place'; end if;
end $body$$do$, 'not refused');
select t.try('0064', 'deleting a draft keeps no pay', 'server', 'write', $do$do $body$ declare before_n int; after_n int; begin
  select count(*) into before_n from public.pay_history;
  delete from public.jobs where id = '{job_c_draft}';
  select count(*) into after_n from public.pay_history;
  if after_n <> before_n then raise exception 'a draft left pay behind'; end if;
end $body$$do$, 'not refused');
select t.try('0064', 'payment records survive a job being deleted', 'server', 'write', $do$do $body$ begin
  if to_regclass('public.job_payments') is null then raise exception 'job_payments missing'; end if;
  if exists (select 1 from pg_constraint where conrelid = 'public.job_payments'::regclass and contype = 'f' and confrelid = 'public.jobs'::regclass and confdeltype = 'c') then raise exception 'payments are deleted with the job'; end if;
end $body$$do$, 'not refused');

-- ---------------------------------------------------------------- 0065: how many people a job is hiring for (public, like the title)
select t.try('0065', 'a visitor reads the openings column on a live job', 'visitor', 'count', 'select openings from public.jobs', 'not refused');
select t.try('0065', 'a clinic can set the openings on its own draft job', 'clinic_c', 'write', $$update public.jobs set openings = 3 where id = '{job_c_draft}'$$, '1 rows');
select t.try('0065', 'a clinic cannot set the openings on another clinic''s job', 'clinic_d', 'write', $$update public.jobs set openings = 3 where id = '{job_c_draft}'$$, 'blocked');
select t.try('0065', 'a candidate cannot set the openings', 'ann', 'write', $$update public.jobs set openings = 3 where id = '{job_c_draft}'$$, 'blocked');
select t.try('0065', 'openings cannot be 0', 'server', 'write', $$update public.jobs set openings = 0 where id = '{job_c_draft}'$$, 'refused');
select t.try('0065', 'openings cannot be more than 5', 'server', 'write', $$update public.jobs set openings = 6 where id = '{job_c_draft}'$$, 'refused');
select t.try('0065', 'a job with no number said starts at 1', 'server', 'value', $$select openings::text from public.jobs where id = '{job_c_live}'$$, '1');
select t.try('0065', 'a clinic cannot change the openings of a live job (only the website can, when 1 is filled)', 'clinic_c', 'write', $$update public.jobs set openings = 4 where id = '{job_c_live}'$$, 'refused');

-- ---------------------------------------------------------------- 0066: planning to move to Canada (private to the candidate)
select t.try('0066', 'Ann can set her own move to Canada tick', 'ann', 'write', $$update public.candidate_profiles set moving_to_canada = true where user_id = '{ann}'$$, '1 rows');
select t.try('0066', 'Ann reads her own tick', 'ann', 'count', 'select moving_to_canada from public.candidate_profiles', '1 rows');
select t.try('0066', 'Bo cannot read Ann''s tick', 'bo', 'count', $$select moving_to_canada from public.candidate_profiles where user_id = '{ann}'$$, 'blocked');
select t.try('0066', 'Bo cannot change Ann''s tick', 'bo', 'write', $$update public.candidate_profiles set moving_to_canada = true where user_id = '{ann}'$$, 'blocked');
select t.try('0066', 'a clinic cannot read the tick with its own sign in', 'clinic_c', 'count', 'select moving_to_canada from public.candidate_profiles', 'blocked');
select t.try('0066', 'a visitor cannot read the tick', 'visitor', 'count', 'select moving_to_canada from public.candidate_profiles', 'blocked');
select t.try('0066', 'a visitor cannot write the tick', 'visitor', 'write', $$update public.candidate_profiles set moving_to_canada = true where user_id = '{ann}'$$, 'refused');

-- ---------------------------------------------------------------- 0067: clinic logo path (public to read, written only by the website)
select t.try('0067', 'a visitor reads the logo path', 'visitor', 'count', 'select logo_path from public.employers', 'not refused');
select t.try('0067', 'a clinic cannot set its own logo path', 'clinic_c', 'write', $$update public.employers set logo_path = 'x/y.webp' where id = '{employer_c}'$$, 'refused');
select t.try('0067', 'a clinic cannot point at another clinic''s logo', 'clinic_d', 'write', $$update public.employers set logo_path = 'c/y.webp' where id = '{employer_d}'$$, 'refused');
select t.try('0067', 'a candidate cannot set a logo path', 'ann', 'write', $$update public.employers set logo_path = 'x/y.webp' where id = '{employer_c}'$$, 'blocked');
select t.try('0067', 'the website can save a logo path', 'server', 'write', $$update public.employers set logo_path = 'c/y.webp' where id = '{employer_c}'$$, '1 rows');
select t.try('0067', 'a logo path cannot be absurdly long', 'server', 'write', $$update public.employers set logo_path = repeat('a', 300) where id = '{employer_c}'$$, 'refused');

-- ---------------------------------------------------------------- 0068: a candidate's skills and sharing switch (private to them)
select t.try('0068', 'Ann can list her own skills and switch sharing on', 'ann', 'write', $$update public.candidate_profiles set skills = array['OCT','French'], share_skills = true where user_id = '{ann}'$$, '1 rows');
select t.try('0068', 'Ann reads her own skills', 'ann', 'count', 'select skills, share_skills from public.candidate_profiles', '1 rows');
select t.try('0068', 'sharing is off unless she switches it on', 'server', 'value', $$select share_skills::text from public.candidate_profiles where user_id = '{bo}'$$, 'false');
select t.try('0068', 'Bo cannot read Ann''s skills', 'bo', 'count', $$select skills from public.candidate_profiles where user_id = '{ann}'$$, 'blocked');
select t.try('0068', 'Bo cannot change Ann''s sharing switch', 'bo', 'write', $$update public.candidate_profiles set share_skills = true where user_id = '{ann}'$$, 'blocked');
select t.try('0068', 'a clinic cannot read skills with its own sign in', 'clinic_c', 'count', 'select skills from public.candidate_profiles', 'blocked');
select t.try('0068', 'a visitor cannot read skills', 'visitor', 'count', 'select skills from public.candidate_profiles', 'blocked');
select t.try('0068', 'a visitor cannot write skills', 'visitor', 'write', $$update public.candidate_profiles set skills = array['OCT'] where user_id = '{ann}'$$, 'refused');
select t.try('0068', 'no more than 30 skills', 'server', 'write', $$update public.candidate_profiles set skills = (select array_agg(g::text) from generate_series(1, 31) g) where user_id = '{ann}'$$, 'refused');

-- ---------------------------------------------------------------- 0069: must-haves on a job (public, like the tags)
select t.try('0069', 'a visitor reads the must-haves on a live job', 'visitor', 'count', 'select must_haves from public.jobs', 'not refused');
select t.try('0069', 'a clinic can set must-haves on its own draft job', 'clinic_c', 'write', $$update public.jobs set must_haves = array['OCT','Wink'] where id = '{job_c_draft}'$$, '1 rows');
select t.try('0069', 'a clinic cannot set must-haves on another clinic''s job', 'clinic_d', 'write', $$update public.jobs set must_haves = array['OCT'] where id = '{job_c_draft}'$$, 'blocked');
select t.try('0069', 'a candidate cannot set must-haves', 'ann', 'write', $$update public.jobs set must_haves = array['OCT'] where id = '{job_c_draft}'$$, 'blocked');
select t.try('0069', 'no more than 5 must-haves', 'server', 'write', $$update public.jobs set must_haves = array['a','b','c','d','e','f'] where id = '{job_c_draft}'$$, 'refused');
select t.try('0069', 'a clinic cannot change the must-haves of a live job', 'clinic_c', 'write', $$update public.jobs set must_haves = array['OCT'] where id = '{job_c_live}'$$, 'refused');

-- ---------------------------------------------------------------- 0070: the pay history salt is a real secret
select t.try('0070', 'a visitor cannot read the secrets table', 'visitor', 'count', 'select * from public.app_secrets', 'refused');
select t.try('0070', 'a candidate cannot read the secrets table', 'ann', 'count', 'select * from public.app_secrets', 'refused');
select t.try('0070', 'a clinic cannot read the secrets table', 'clinic_c', 'count', 'select * from public.app_secrets', 'refused');
select t.try('0070', 'a clinic cannot write the secrets table', 'clinic_c', 'write', $$update public.app_secrets set value = 'x'$$, 'refused');
select t.try('0070', 'the salt exists and is long', 'server', 'value', $$select (char_length(value) >= 32)::text from public.app_secrets where name = 'pay_history_salt'$$, 'true');
select t.try('0070', 'the fingerprint is not the old guessable one, is stable for 1 clinic and differs between clinics', 'server', 'write', $do$do $body$ declare a1 text; a2 text; b1 text; old_guess text; begin
  delete from public.pay_history;
  insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status, posted_at, expires_at) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 50000, 60000, true, false, 'A made up description that is long enough to pass the checks.', 'live', now(), now() + interval '30 days');
  insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status, posted_at, expires_at) values ('{employer_c}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 51000, 61000, true, false, 'A made up description that is long enough to pass the checks.', 'live', now(), now() + interval '30 days');
  insert into public.jobs (employer_id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, is_existing_vacancy, uses_ai_screening, description, status, posted_at, expires_at) values ('{employer_d}', 'Optician', 'Optician', 'Full time', 'Ontario', 'Guelph', 'year', 52000, 62000, true, false, 'A made up description that is long enough to pass the checks.', 'live', now(), now() + interval '30 days');
  delete from public.jobs where employer_id in ('{employer_c}', '{employer_d}') and pay_min in (50000, 51000, 52000);
  select source_key into a1 from public.pay_history where pay_min = 50000;
  select source_key into a2 from public.pay_history where pay_min = 51000;
  select source_key into b1 from public.pay_history where pay_min = 52000;
  old_guess := md5('kestrel-pay-history-2026:' || '{employer_c}');
  if a1 is null or a1 <> a2 then raise exception 'same clinic gave different fingerprints (% and %)', a1, a2; end if;
  if a1 = b1 then raise exception 'two clinics share a fingerprint'; end if;
  if a1 = old_guess or a1 not like 'k:%' then raise exception 'still using the old fingerprint'; end if;
end $body$$do$, 'not refused');

-- ---------------------------------------------------------------- 0071: job alert emails have their own switch (written only by the website)
select t.try('0071', 'a visitor cannot read the job alerts switch', 'visitor', 'count', 'select alerts_unsubscribed_at from public.profiles', 'refused');
select t.try('0071', 'Ann can read her own job alerts switch', 'ann', 'count', 'select alerts_unsubscribed_at from public.profiles', '1 rows');
select t.try('0071', 'Ann cannot switch her own alerts off or on directly (only the website does)', 'ann', 'write', $$update public.profiles set alerts_unsubscribed_at = now() where id = '{ann}'$$, 'refused');
select t.try('0071', 'Bo cannot change Ann''s switch', 'bo', 'write', $$update public.profiles set alerts_unsubscribed_at = now() where id = '{ann}'$$, 'refused');
select t.try('0071', 'the website can set and clear it', 'server', 'write', $$update public.profiles set alerts_unsubscribed_at = now() where id = '{ann}'$$, '1 rows');
select t.try('0071', 'alerts are on unless someone turned them off', 'server', 'value', $$select (alerts_unsubscribed_at is null)::text from public.profiles where id = '{bo}'$$, 'true');

-- ---------------------------------------------------------------- 0072: featured jobs (written only by the website)
select t.try('0072', 'a visitor can read when a job stops being featured', 'visitor', 'count', 'select featured_until from public.jobs', 'not refused');
select t.try('0072', 'a clinic cannot feature its own job', 'clinic_c', 'write', $$update public.jobs set featured_until = now() + interval '30 days' where id = '{job_c_live}'$$, 'refused');
select t.try('0072', 'a clinic cannot add a job that is already featured', 'clinic_c', 'write', $$insert into public.jobs (employer_id, title, featured_until) values ('{employer_c}', 'Optician', now() + interval '30 days')$$, 'refused');
select t.try('0072', 'a candidate cannot feature a job', 'ann', 'write', $$update public.jobs set featured_until = now() + interval '30 days' where id = '{job_c_live}'$$, 'refused');
select t.try('0072', 'the website can feature a job', 'server', 'write', $$update public.jobs set featured_until = now() + interval '7 days' where id = '{job_c_live}'$$, '1 rows');
select t.try('0072', 'the website can end the feature', 'server', 'write', $$update public.jobs set featured_until = null where id = '{job_c_live}'$$, '1 rows');
