"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { focusFirstProblem } from "@/components/focus-problem";
import { agreeToTerms, chooseAccountType, forgotPassword, resetPassword, signIn, signUp } from "@/lib/auth-actions";
import GoogleButton from "@/components/GoogleButton";
import Turnstile from "@/components/Turnstile";
import { ACCOUNT_TYPES, MARKETING_CONSENT_TEXT, MIN_PASSWORD, type FormState } from "@/lib/auth-copy";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

// Sends the form without React's automatic reset, so a wrong password does not
// clear what the person typed.
function useAuthForm(action: Action) {
  // If sending fails (a dropped signal, a time out), show a message and keep what was typed.
  const safe: Action = async (prev, form) => {
    try {
      return await action(prev, form);
    } catch (e) {
      // A redirect after a successful save is not a failure, so let it through.
      if (String((e as { digest?: unknown } | null)?.digest ?? "").startsWith("NEXT_REDIRECT")) throw e;
      return { ...prev, error: "We couldn't send that just now. Please check your connection and try again." };
    }
  };
  const [state, run, pending] = useActionState(safe, {} as FormState);
  // After a send that comes back with a mistake, move keyboard focus to the message instead of leaving it behind.
  const formRef = useRef<HTMLFormElement | null>(null);
  const waiting = useRef(false);
  useEffect(() => {
    if (!waiting.current || pending) return;
    waiting.current = false;
    if (formRef.current && state.error) focusFirstProblem(formRef.current);
  }, [state, pending]);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    formRef.current = e.currentTarget;
    waiting.current = true;
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, submit };
}

// A password box with an eye to show or hide what has been typed.
function PasswordField({ id, name, label, autoComplete, hint, minLength, error }: { id: string; name: string; label: string; autoComplete: string; hint?: string; minLength?: number; error?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className={`row ${error ? "invalid" : ""}`}>
      <label className="lab" htmlFor={id}>{label}</label>
      <div className="pw">
        <input id={id} name={name} type={shown ? "text" : "password"} autoComplete={autoComplete} minLength={minLength} required aria-describedby={[hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined} aria-invalid={error ? true : undefined} />
        <button type="button" className="pw-toggle" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label={shown ? "Hide password" : "Show password"}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {shown && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      {hint && <p className="help" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="err" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  );
}

function Problem({ text }: { text?: string }) {
  return text ? (
    <p className="err form-err" role="alert">
      {text}
    </p>
  ) : null;
}

// Replaces the whole form once it has worked, with its own heading.
function Done({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="auth-done" tabIndex={-1} ref={(el) => el?.focus()}>
      <h1>{title}</h1>
      {children}
      <p className="alt"><Link href="/sign-in">Back to sign in</Link></p>
    </div>
  );
}

// Clinic accounts are by invitation until the free launch. Candidates leave this blank.
function InviteField({ id }: { id: string }) {
  return (
    <div className="row">
      <label className="lab" htmlFor={id}>Invitation code (clinics only)</label>
      <input id={id} name="invite" type="text" autoComplete="off" maxLength={60} />
      <p className="help">Clinic accounts are by invitation while we get ready to open. Looking for a job? Leave this empty.</p>
    </div>
  );
}

export function SignInForm({ notice, next, google = false, signupOpen = true }: { notice?: string; next?: string; google?: boolean; signupOpen?: boolean }) {
  const { state, pending, submit } = useAuthForm(signIn);
  return (
    <>
    {google && <GoogleButton next={next} />}
    <form onSubmit={submit} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {notice && <p className="err form-err" role="alert">{notice}</p>}
      <div className="row">
        <label className="lab" htmlFor="si-email">Email</label>
        <input id="si-email" name="email" type="email" autoComplete="email" required />
      </div>
      <PasswordField id="si-password" name="password" label="Password" autoComplete="current-password" />
      {state.check && <Turnstile resetSignal={state} />}
      <Problem text={state.error} />
      <button type="submit" className="btn" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
      <p className="alt"><Link href="/forgot-password">Forgot your password?</Link></p>
      {signupOpen ? (
        <p className="alt">New to Kestrel? <Link href={next ? `/sign-up?next=${encodeURIComponent(next)}` : "/sign-up"}>Create an account</Link></p>
      ) : (
        <p className="alt">New to Kestrel? <Link href="/#join">Join the waitlist</Link></p>
      )}
    </form>
    </>
  );
}

// `team` is a clinic team invitation (migration 0045): the account joins that clinic as soon as it is created.
export function SignUpForm({ defaultType = "candidate", google = false, inviteOnly = false, invitation, next, team, postingSoon = false }: { defaultType?: "candidate" | "clinic"; postingSoon?: boolean; google?: boolean; inviteOnly?: boolean; invitation?: string; next?: string; team?: { code: string; clinicName: string; email: string } }) {
  const { state, pending, submit } = useAuthForm(signUp);
  if (state.message) {
    return (
      <Done title="Thanks for creating your account">
        <p className="auth-intro">
          We have sent a confirmation link to <strong>{state.email}</strong>. Open it to confirm your address, then sign in.
        </p>
        <p className="help">It can take a minute to arrive. If you don&apos;t see it, check your spam or junk folder.</p>
        {postingSoon && <p className="help">You can look around as soon as you are signed in. Kestrel is in its pre launch phase, so clinics cannot post jobs yet. We expect to launch in early 2027 and will email you then.</p>}
      </Done>
    );
  }
  return (
    <>
      {team ? (
        <>
          <h1>Join {team.clinicName}</h1>
          <p className="auth-intro">Create your account to join your clinic&apos;s team on Kestrel. Use the email address the invitation was sent to.</p>
        </>
      ) : (
      <>
      <h1>Create your account</h1>
      <p className="auth-intro">
        Free to join. {postingSoon ? "We are in our pre launch phase, so create an account to look around and tell us what you think. Clinics can set up a profile now, and posting opens at our launch in early 2027." : "Candidates can save a resume and follow their applications, and clinics can post jobs."} Tick the second box below if you would also like launch news and tips for getting started.
      </p>
      {defaultType === "clinic" ? (
        <p className="help">Hiring? Choose I&apos;m hiring below. You set up your clinic profile next, and your alert email stays private.</p>
      ) : (
        <p className="help">Looking for a job? Your profile and resume stay private until you apply. A clinic sees only what you send with an application.</p>
      )}
      </>
      )}
      {google && !team && <GoogleButton next={`/welcome?type=${defaultType}${next ? `&next=${encodeURIComponent(next)}` : ""}`} note="Next, you will choose whether you are looking for a job or hiring." />}
    <form onSubmit={submit} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {team ? (
        <>
          <input type="hidden" name="accountType" value="clinic" />
          <input type="hidden" name="team" value={team.code} />
        </>
      ) : (
      <div className={`row ${state.errors?.accountType ? "invalid" : ""}`}>
        <p className="lab" id="su-type">I am</p>
        <div className="choices" role="radiogroup" aria-labelledby="su-type" aria-describedby={state.errors?.accountType ? "su-type-err" : undefined} aria-invalid={state.errors?.accountType ? true : undefined}>
          {ACCOUNT_TYPES.map((a) => (
            <label className="choice" key={a.value}>
              <input type="radio" name="accountType" value={a.value} defaultChecked={a.value === defaultType} />
              <span>{a.label}</span>
            </label>
          ))}
        </div>
        {state.errors?.accountType && <p className="err" id="su-type-err" role="alert">{state.errors.accountType}</p>}
      </div>
      )}
      <div className="pair">
        <div className={`row ${state.errors?.firstName ? "invalid" : ""}`}>
          <label className="lab" htmlFor="su-first">First name</label>
          <input id="su-first" name="firstName" type="text" autoComplete="given-name" required aria-invalid={state.errors?.firstName ? true : undefined} aria-describedby={state.errors?.firstName ? "su-first-err" : undefined} />
          {state.errors?.firstName && <p className="err" id="su-first-err" role="alert">{state.errors.firstName}</p>}
        </div>
        <div className={`row ${state.errors?.lastName ? "invalid" : ""}`}>
          <label className="lab" htmlFor="su-last">Last name</label>
          <input id="su-last" name="lastName" type="text" autoComplete="family-name" required aria-invalid={state.errors?.lastName ? true : undefined} aria-describedby={state.errors?.lastName ? "su-last-err" : undefined} />
          {state.errors?.lastName && <p className="err" id="su-last-err" role="alert">{state.errors.lastName}</p>}
        </div>
      </div>
      <div className={`row ${state.errors?.email ? "invalid" : ""}`}>
        <label className="lab" htmlFor="su-email">Email</label>
        <input id="su-email" name="email" type="email" autoComplete="email" required defaultValue={team?.email} aria-invalid={state.errors?.email ? true : undefined} aria-describedby={state.errors?.email ? "su-email-err" : undefined} />
        {state.errors?.email && <p className="err" id="su-email-err" role="alert">{state.errors.email}</p>}
      </div>
      {!team && (
        <details className="teamcodebox">
          <summary>I have an invite code from my clinic</summary>
          <div className="row">
            <label className="lab" htmlFor="su-team">Invite code</label>
            <input id="su-team" name="team" type="text" autoComplete="off" placeholder="KT-XXXX-XXXX" maxLength={20} />
            <p className="help">From the email your clinic sent. Your account joins their team as soon as it is created.</p>
          </div>
        </details>
      )}
      {invitation && <input type="hidden" name="invite" value={invitation} />}
      {invitation && <p className="help">You have an invitation, so you can create your account now.</p>}
      {inviteOnly && !invitation && !team && <InviteField id="su-invite" />}
      <PasswordField id="su-password" name="password" label="Password" error={state.errors?.password} autoComplete="new-password" minLength={MIN_PASSWORD} hint={`At least ${MIN_PASSWORD} characters. A few words you will remember work well.`} />
      <div className={`row ${state.errors?.agree ? "invalid" : ""}`}>
        <label className="consent">
          <input name="agree" type="checkbox" aria-invalid={state.errors?.agree ? true : undefined} aria-describedby={state.errors?.agree ? "su-agree-err" : undefined} />
          <span>
            I agree to the <Link href="/terms" target="_blank">terms of use<span className="sr"> (opens in a new tab)</span></Link> and the <Link href="/privacy" target="_blank">privacy policy<span className="sr"> (opens in a new tab)</span></Link>.
          </span>
        </label>
        {state.errors?.agree && <p className="err" id="su-agree-err" role="alert">{state.errors.agree}</p>}
      </div>
      <div className="row">
        <label className="consent">
          <input name="marketing" type="checkbox" />
          <span>{MARKETING_CONSENT_TEXT}</span>
        </label>
      </div>
      <Turnstile resetSignal={state} />
      <Problem text={state.error} />
      <button type="submit" className="btn" disabled={pending}>{pending ? "Creating your account" : "Create my account"}</button>
      <p className="alt">Already have an account? <Link href="/sign-in">Sign in</Link></p>
    </form>
    </>
  );
}

export function ForgotPasswordForm() {
  const { state, pending, submit } = useAuthForm(forgotPassword);
  if (state.message) {
    return (
      <Done title="Check your email">
        <p className="auth-intro">{state.message}</p>
        <p className="help">It can take a minute to arrive. If you don&apos;t see it, check your spam or junk folder.</p>
      </Done>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <h1>Reset your password</h1>
      <p className="auth-intro">Enter your email and we will send you a link.</p>
      <div className="row">
        <label className="lab" htmlFor="fp-email">Email</label>
        <input id="fp-email" name="email" type="email" autoComplete="email" required />
      </div>
      <Turnstile resetSignal={state} />
      <Problem text={state.error} />
      <button type="submit" className="btn" disabled={pending}>{pending ? "Sending" : "Send me a link"}</button>
      <p className="alt"><Link href="/sign-in">Back to sign in</Link></p>
    </form>
  );
}

export function ResetPasswordForm() {
  const { state, pending, submit } = useAuthForm(resetPassword);
  return (
    <form onSubmit={submit} noValidate>
      <PasswordField id="rp-password" name="password" label="New password" autoComplete="new-password" minLength={MIN_PASSWORD} hint={`At least ${MIN_PASSWORD} characters.`} />
      <PasswordField id="rp-again" name="again" label="Type it again" autoComplete="new-password" />
      <Problem text={state.error} />
      <button type="submit" className="btn" disabled={pending}>{pending ? "Saving" : "Save my new password"}</button>
    </form>
  );
}

export function WelcomeForm({ defaultType = "candidate", email, hasName, inviteOnly = false, next }: { defaultType?: "candidate" | "clinic"; email: string; hasName: boolean; inviteOnly?: boolean; next?: string }) {
  const { state, pending, submit } = useAuthForm(chooseAccountType);
  return (
    <form onSubmit={submit} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <h1>Welcome to Kestrel</h1>
      <p className="auth-intro">You are signed in as <strong>{email}</strong>. One last step, so we can set up the right account.</p>
      <div className="row">
        <p className="lab" id="wl-type">I am</p>
        <div className="choices" role="radiogroup" aria-labelledby="wl-type">
          {ACCOUNT_TYPES.map((a) => (
            <label className="choice" key={a.value}>
              <input type="radio" name="accountType" value={a.value} defaultChecked={a.value === defaultType} />
              <span>{a.label}</span>
            </label>
          ))}
        </div>
      </div>
      {!hasName && (
        <div className="pair">
          <div className="row"><label className="lab" htmlFor="wl-first">First name</label><input id="wl-first" name="firstName" type="text" autoComplete="given-name" /></div>
          <div className="row"><label className="lab" htmlFor="wl-last">Last name</label><input id="wl-last" name="lastName" type="text" autoComplete="family-name" /></div>
        </div>
      )}
      {inviteOnly && <InviteField id="wl-invite" />}
      <div className="row">
        <label className="consent">
          <input name="agree" type="checkbox" />
          <span>I agree to the <Link href="/privacy" target="_blank">privacy policy<span className="sr"> (opens in a new tab)</span></Link> and the <Link href="/terms" target="_blank">terms of use<span className="sr"> (opens in a new tab)</span></Link>.</span>
        </label>
        <label className="consent">
          <input name="marketing" type="checkbox" />
          <span>{MARKETING_CONSENT_TEXT}</span>
        </label>
      </div>
      <Problem text={state.error} />
      <button type="submit" className="btn" disabled={pending}>{pending ? "Saving" : "Continue"}</button>
    </form>
  );
}

// Asked once of a signed in person who has no record of agreeing to the terms (audit P1-03, app/welcome/terms).
export function TermsForm({ email }: { email: string }) {
  const { state, pending, submit } = useAuthForm(agreeToTerms);
  return (
    <form onSubmit={submit} noValidate>
      <h1>Before you carry on</h1>
      <p className="auth-intro">You are signed in as <strong>{email}</strong>. We don&apos;t have a record of you agreeing to our terms of use and privacy policy, so please read them and tick the box. You only need to do this once.</p>
      <div className="row">
        <label className="consent">
          <input name="agree" type="checkbox" />
          <span>I agree to the <Link href="/terms" target="_blank">terms of use<span className="sr"> (opens in a new tab)</span></Link> and the <Link href="/privacy" target="_blank">privacy policy<span className="sr"> (opens in a new tab)</span></Link>.</span>
        </label>
      </div>
      <Problem text={state.error} />
      <button type="submit" className="btn" disabled={pending}>{pending ? "Saving" : "Continue"}</button>
    </form>
  );
}
