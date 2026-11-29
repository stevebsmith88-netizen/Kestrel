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
