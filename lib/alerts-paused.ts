// The note on the job alerts page for a person who turned off job alert emails (audit P1-51, then outside review finding TR-03). Job alert emails
// have their own switch since migration 0071: turning off news, tips and offers no longer stops them. The alerts are kept, so turning the emails
// back on in Email choices starts them again. Kept free of app imports so it can be tested (lib/alerts-paused.test.ts).

export const ALERTS_PAUSED_NOTE =
  "You have turned off job alert emails, so we are not emailing your job alerts at the moment. Your alerts are kept. To get them again, tick the job alerts box under Email choices on your account page.";

type SwitchRow = { unsubscribed_at?: string | null; alerts_unsubscribed_at?: string | null } | null | undefined;

// Off when the person turned them off. On a database without migration 0071 there is no separate switch, so the older all in one stop still counts.
export const alertsPaused = (profile: SwitchRow, hasSwitch = true) => Boolean(hasSwitch ? profile?.alerts_unsubscribed_at : profile?.unsubscribed_at);
