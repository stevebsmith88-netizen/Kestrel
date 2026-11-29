// Wording and small helpers shared by the account forms (in the browser) and the
// server actions that save them. Keep the consent wording identical to what
// people see: it is saved with their account as the record of what they agreed to.

export const ACCOUNT_TYPES = [
  { value: "candidate", label: "I'm looking for a job" },
  { value: "clinic", label: "I'm hiring" },
] as const;

export const MARKETING_CONSENT_TEXT =
  "Yes, email me launch news, tips for getting started, product updates and offers from Kestrel Eye Care Jobs. I can unsubscribe at any time.";

// Saved with each account as the record of which terms were agreed to. Change it when the terms change
// in a way people need to agree to again (for example when the lawyer's version replaces the draft).
export const TERMS_VERSION = "2026-10-30 draft";

export const MIN_PASSWORD = 10;

export const NOT_CONNECTED = "Sign in isn't connected yet. Please try again shortly.";

// "check" asks the form to show the bot check (used by sign in after too many failed attempts).
export type FormState = { error?: string; errors?: Record<string, string>; message?: string; email?: string; check?: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (value: string) => EMAIL.test(value);

// Only allow a redirect to a page on this site, never to another address. Browsers quietly strip tabs and line
// breaks from addresses, so "/\t/example.com" would otherwise become "//example.com". Anything with a control
// character, a space or a backslash is refused, and what is left must still resolve to this site.
export function safeNext(value: string | null, fallback = "/dashboard") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\s\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const base = "https://site.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

// A page address with the safe "next" address added, so someone sent through several steps (first step, profile) can still be taken back to the
// job they came from. An unsafe or missing address is dropped (audit P1-34).
export function withNext(path: string, next: string | null | undefined) {
  const safe = safeNext(next ?? null, "");
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path;
}

// Everything wrong with a sign up form at once, each message for its own box (outside review finding AC-01), so nobody fixes one problem only to
// meet the next. The keys are the names of the boxes. Checked again on the server, which is the one that counts.
export function signUpProblems(v: { accountType: string; firstName: string; lastName: string; email: string; password: string; agree: boolean }): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!ACCOUNT_TYPES.some((a) => a.value === v.accountType)) errors.accountType = "Choose whether you are looking for a job or hiring.";
  if (!v.firstName) errors.firstName = "Enter your first name.";
  if (!v.lastName) errors.lastName = "Enter your last name.";
  if (!isEmail(v.email)) errors.email = "Enter an email address like example@mysite.com.";
  if (v.password.length < MIN_PASSWORD) errors.password = `Your password needs at least ${MIN_PASSWORD} characters.`;
  if (!v.agree) errors.agree = "Please agree to the terms of use and the privacy policy to continue.";
  return errors;
}
