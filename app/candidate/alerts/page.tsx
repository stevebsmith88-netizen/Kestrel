import type { Metadata } from "next";
import { alertEmailsAreOff } from "@/lib/alerts-switch";
import AppBar from "@/components/AppBar";
import AppFooter from "@/components/AppFooter";
import AlertForm from "@/components/AlertForm";
import { requireRole } from "@/lib/auth";
import { practiceLabel } from "@/lib/jobs";
import { deleteAlert } from "@/lib/alert-actions";
import { supabaseServer } from "@/lib/supabase/server";
import { ALERTS_PAUSED_NOTE } from "@/lib/alerts-paused";
import Link from "next/link";
import { listFollows } from "@/lib/follow-server";
import { unfollow } from "@/lib/follow-actions";
import { FOLLOW_LIMIT } from "@/lib/follows";

export const metadata: Metadata = { title: "Job alerts | Kestrel Eye Care Jobs", robots: { index: false } };

export const dynamic = "force-dynamic";

type Alert = { id: string; role_category: string | null; province: string | null; practice_type: string | null; frequency: string };

const describe = (a: Alert) =>
  [a.role_category ?? "Any role", a.province ?? "all of Canada", a.practice_type ? `${practiceLabel(a.practice_type).toLowerCase()} employers` : "any type of employer", a.frequency].join(" · ");

export default async function Alerts() {
  const session = await requireRole("candidate");
  const db = await supabaseServer();
  const { data } = db ? await db.from("job_alerts").select("id, role_category, province, practice_type, frequency").order("created_at", { ascending: true }) : { data: null };
  const alerts = (data ?? []) as Alert[];
  // Read on its own, so the page still works if it fails. Job alert emails have their own switch (migration 0071).
  const paused = db ? (await alertEmailsAreOff(db as unknown as Parameters<typeof alertEmailsAreOff>[0], session.userId)) === "off" : false;
  const follows = await listFollows(session.userId);
  return (
    <>
      <AppBar session={session} current="/candidate/alerts" />
      <main id="main" tabIndex={-1} className="app">
        <div className="wrap narrow">
          <h1>Hear about new jobs first</h1>
          <p className="lede2">Tell us what you are looking for and we will email you when a matching job is posted. You choose how often, daily, weekly or monthly, and every email has an unsubscribe link. These are emails you set up yourself, so they do not depend on the news box you may have ticked at sign up.</p>
          {paused && (
            <div className="notice warn noticerow" role="status">
              <p>{ALERTS_PAUSED_NOTE}</p>
              <Link href="/account#ac-email-prefs" className="btn sm ghost">Go to Email choices</Link>
            </div>
          )}
          <div className="stackcards">
            <section className="card">
              <h2>Your alerts</h2>
              {alerts.length === 0 ? (
                <p className="help">You have no alerts yet. Add one below.</p>
              ) : (
                <ul className="alertlist">
                  {alerts.map((a) => (
                    <li key={a.id}>
                      <span>{describe(a)}</span>
                      <form action={deleteAlert}><input type="hidden" name="id" value={a.id} /><button type="submit" className="linkbtn">Remove</button></form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            {alerts.length < 5 && <AlertForm />}
            <section className="card" id="following">
              <h2>Clinics and companies you follow</h2>
              <p className="help">You are emailed when a place you follow posts a new job, in the same daily email as your alerts. They are never told who follows them. You can follow up to {FOLLOW_LIMIT}, from their page on Kestrel.</p>
              {follows.length === 0 ? (
                <p className="help">You are not following anyone yet. Open a clinic or company page and press Follow for new jobs. <Link href="/jobs">Find jobs</Link></p>
              ) : (
                <ul className="alertlist">
                  {follows.map((f) => (
                    <li key={f.employerId}>
                      <span>{f.href ? <Link href={f.href}>{f.name}</Link> : f.name}{f.place ? ` · ${f.place}` : ""}</span>
                      <form action={unfollow}><input type="hidden" name="employerId" value={f.employerId} /><button type="submit" className="linkbtn">Unfollow</button></form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>
      <AppFooter />
    </>
  );
}
