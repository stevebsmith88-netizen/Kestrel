// The getting started checklists on the clinic and candidate home pages (marketing audit item 15). Each step is done or not from facts
// the home page already has, and the list goes away once every step is done. The last step is the same aha moment as
// docs/definitions.md: a clinic's first application received, a candidate's first application sent.

export type Step = { label: string; detail: string; href: string; cta: string; done: boolean };

export function clinicSteps(f: { hasProfile: boolean; submitted: number; live: number; applications: number }): Step[] {
  return [
    { label: "Set up your clinic profile", detail: "Your clinic's name, where it is and where to send applicant alerts. About 2 minutes.", href: "/clinic/profile", cta: "Create my profile", done: f.hasProfile },
    { label: "Post your first job", detail: "Write a few lines and the ad builder drafts the rest. Include the pay range.", href: "/clinic/jobs/new", cta: "Post a job", done: f.submitted > 0 },
    { label: "Get it live", detail: "During launch, a person reads each post, usually within 1 business day, and then it goes live.", href: "/clinic", cta: "See my jobs", done: f.live > 0 },
    { label: "Receive your first application", detail: "Share the job link on your clinic's own pages to help it along.", href: "/resources#pay", cta: "Check typical pay", done: f.applications > 0 },
  ];
}

export function candidateSteps(f: { profileReady: boolean; lookingFor: boolean; hasAlert: boolean; applications: number }): Step[] {
  return [
    { label: "Add your role, town and resume", detail: "Then you can apply to any job in a few clicks.", href: "/candidate/profile", cta: "Complete my profile", done: f.profileReady },
    { label: "Say what you are looking for", detail: "Your town or provinces, and the pay you need, so the suggestions fit.", href: "/candidate/profile#looking-for", cta: "Add what I want", done: f.lookingFor },
    { label: "Set a job alert", detail: "We email you when a job matches. Daily, weekly or monthly.", href: "/candidate/alerts", cta: "Set an alert", done: f.hasAlert },
    { label: "Send your first application", detail: "Every job shows its pay, and you can save a cover letter to reuse.", href: "/jobs", cta: "Find jobs", done: f.applications > 0 },
  ];
}

// The first step still to do, so the list can point at it.
export const nextStep = (steps: Step[]) => steps.find((s) => !s.done) ?? null;
export const allDone = (steps: Step[]) => steps.every((s) => s.done);

// "Say what you are looking for" counts as done only once a preference from that part of the profile is saved: other
// provinces, types of work, the pay needed, a practice type or other roles. The role and town from the first step page
// do not count, and nor does the distance, which starts at 25 km for everyone (review item D-04).
export function lookingForSaved(p: {
  pref_provinces?: string[] | null; pref_employment_types?: string[] | null; pref_other_roles?: string[] | null;
  pref_min_pay?: number | string | null; pref_practice?: string | null;
} | null): boolean {
  if (!p) return false;
  const any = (a?: string[] | null) => (a ?? []).length > 0;
  return any(p.pref_provinces) || any(p.pref_employment_types) || any(p.pref_other_roles) || (p.pref_min_pay != null && String(p.pref_min_pay) !== "") || !!p.pref_practice;
}
