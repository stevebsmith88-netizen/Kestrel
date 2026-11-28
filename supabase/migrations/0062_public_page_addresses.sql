-- 0062: a clinic's public page address is saved, not worked out each time (Steve, 20th November 2026, built 28th November 2026). Safe to run twice.
--
-- Until now the address of a clinic's page (/clinics/name-town) was worked out from the name and town of every clinic, so when a second clinic
-- with the same name and town signed up, the first clinic's address gained a code on the end and its links and Google's record of the page broke.
-- `public_slug` holds the address, saved the first time the page is published and never changed again by the website.
--
-- Only the website's server can WRITE it: it is not granted to a clinic's own sign in, so a clinic cannot pick its address. Visitors cannot read
-- it either (the address is public on the page itself, but the column is not offered to the visitor key). A clinic can read its own row.
-- The first time the website runs after this SQL, it saves the address every live page has TODAY, so no existing address changes.
-- Two clinics can never hold the same address (the unique index), and an address is lowercase letters and numbers joined by single hyphens.

alter table public.employers add column if not exists public_slug text;

alter table public.employers drop constraint if exists employers_public_slug_format;
alter table public.employers add constraint employers_public_slug_format check (
  public_slug is null or (public_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(public_slug) <= 200)
);

create unique index if not exists employers_public_slug_key on public.employers (public_slug) where public_slug is not null;
