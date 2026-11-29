-- 0067: a clinic or company logo (Steve, 28th November 2026, build list B1). Safe to run twice.
--
-- The picture itself lives in a public storage bucket called clinic-logos (made by the website the first time a logo is uploaded). The website
-- checks and resizes it, takes off any location data, and saves its path here. Only the website's server can write the path: it is not granted to
-- a clinic's own sign in, so a clinic cannot point at someone else's picture. Anyone may read it, because logos are public. A logo is shown
-- only for a clinic that is claimed (a found listing never gets one) and only on pages that exist because a job was approved.

alter table public.employers add column if not exists logo_path text;

alter table public.employers drop constraint if exists employers_logo_path_length;
alter table public.employers add constraint employers_logo_path_length check (logo_path is null or char_length(logo_path) <= 200);

grant select (logo_path) on public.employers to anon, authenticated;
