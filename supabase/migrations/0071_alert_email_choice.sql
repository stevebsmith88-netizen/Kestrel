-- 0071: job alert emails get their own switch, apart from news (Steve, 29th November 2026, outside review finding TR-03). Safe to run twice.
--
-- Until now one Unsubscribe stopped everything, alerts included, so turning off the news box also stopped the alerts a person had set up. Now
-- profiles.unsubscribed_at means "no news, tips or offers" and profiles.alerts_unsubscribed_at means "no job alert emails" (the alerts a
-- person sets up, the clinics they follow and the saved job reminders). Each kind of email carries its own unsubscribe link, and a third
-- link stops everything. Only the website's server writes it. A person who had already unsubscribed keeps their alerts off.

alter table public.profiles add column if not exists alerts_unsubscribed_at timestamptz;

update public.profiles set alerts_unsubscribed_at = unsubscribed_at where unsubscribed_at is not null and alerts_unsubscribed_at is null;
