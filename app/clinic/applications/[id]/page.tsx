import type { Metadata } from "next";
import { matchMustHaves, matchText } from "@/lib/must-haves";
import { loadSharedSkills } from "@/lib/applicant-skills";
import { SKILLS_NOT_VERIFIED, skillsCount } from "@/lib/skills";
import Link from "next/link";
import { notFound } from "next/navigation";
import AppBar from "@/components/AppBar";
import AppFooter from "@/components/AppFooter";
import { AppStatusBadge, Steps } from "@/components/AppStatus";
import NoteForm from "@/components/NoteForm";
import RegisterCheck from "@/components/RegisterCheck";
import { DOES, type Does } from "@/lib/licence";
import StatusForm from "@/components/StatusForm";
import { requireRole } from "@/lib/auth";
import { getMyJob, levelForJob } from "@/lib/clinic";
import { canEdit, VIEW_ONLY_TEXT } from "@/lib/team";
import { APP_LABELS, type AppStatus } from "@/lib/applications";
import { getApplicationForClinic } from "@/lib/candidate";
import { longDate } from "@/lib/jobs";
import { calendarLinks, detailsLines, splitInterview } from "@/lib/interview-details";
import { cleanSocialUrl } from "@/lib/social-links";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Application | Kestrel Eye Care Jobs", robots: { index: false } };

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ClinicApplication({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("clinic");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  // The database only returns this if the application is to one of this clinic's own jobs.
  const found = await getApplicationForClinic(id);
  if (!found) notFound();
  let { application: a, history } = found;

  // Opening an application marks it as viewed, so the candidate can see it has been read.
  if (a.status === "applied") {
    const admin = supabaseAdmin();
    if (admin) {
      const now = new Date().toISOString();
      await admin.from("applications").update({ status: "viewed", viewed_at: now, status_changed_at: now, updated_at: now }).eq("id", id).eq("status", "applied");
      await admin.from("application_events").insert({ application_id: id, status: "viewed" });
      a = { ...a, status: "viewed", viewed_at: now };
      history = [...history, { status: "viewed", note: null, created_at: now }];
    }
  }

  const editor = canEdit(await levelForJob(session.userId, a.job_id)); // the level at this job's own clinic (audit P2-01)
  const db = await supabaseServer();
  const { data: noteRow } = db ? await db.from("application_notes").select("note").eq("application_id", id).maybeSingle() : { data: null };
  const who = a.applicant;
  // Skills the candidate chose to share, read now from their profile (migration 0068). Nothing when sharing is off.
  const skills = await loadSharedSkills(id);
  const jobForMatch = a.job_id ? await getMyJob(a.job_id) : null;
  const match = matchMustHaves(jobForMatch?.must_haves, skills);
  // Re-checked on the way out, so only a real LinkedIn profile address can ever become a link a clinic clicks.
  const linkedinUrl = cleanSocialUrl("linkedin", who.linkedin_url, "candidate").url || null;

  // The booked interview, kept in the last lines of the message the candidate was sent (no extra storage).
  const booked = a.status === "interview" ? splitInterview(a.clinic_message) : null;
  const calendar = booked?.interview ? calendarLinks({ id: a.id, jobTitle: a.job_title, clinicName: a.clinic_name ?? "the clinic", interview: booked.interview, link: booked.link, candidateName: who.name ?? null }) : null;

  return (
    <>
      <AppBar session={session} current="/clinic" />
      <main id="main" tabIndex={-1} className="app">
        <div className="wrap">
          <p className="back"><Link href={`/clinic/jobs/${a.job_id}/applicants`}>Back to all applicants</Link></p>
          <p className="kicker">{a.job_title}</p>
          <h1>{who.name ?? "Applicant"}</h1>

          <div className="appgrid">
            <div className="stackcards">
              <section className="card">
                <div className="listhead tight"><h2>Where it stands</h2><AppStatusBadge status={a.status} /></div>
                <Steps current={a.status} history={history.map((h) => h.status)} />
              </section>

              {booked?.interview && (
                <section className="card">
                  <h2>Interview</h2>
                  <ul className="interviewdetails">
                    {detailsLines(booked.interview, booked.link).map((line) => <li key={line}>{line}</li>)}
                  </ul>
                  <p>
                    {booked.link && <a className="btn" href={booked.link} target="_blank" rel="noopener noreferrer">Join the meeting<span className="sr"> (opens in a new tab)</span></a>}{" "}
                    {calendar && (
                      <>
                        <a className="btn ghost" href={`/clinic/applications/${a.id}/calendar`}>Add to my calendar</a>{" "}
                        <a className="btn sm ghost" href={calendar.google} target="_blank" rel="noopener noreferrer">Google Calendar</a>{" "}
                        <a className="btn sm ghost" href={calendar.outlook} target="_blank" rel="noopener noreferrer">Outlook</a>
                      </>
                    )}
                  </p>
                  <p className="help">&quot;Add to my calendar&quot; downloads a file that opens in Apple Calendar (iCloud), and in most other calendar apps.</p>
                </section>
              )}

              <section className="card">
                <h2>Cover letter</h2>
                {a.cover_letter ? <div className="adbody letter">{a.cover_letter}</div> : <p className="help">They did not include a cover letter.</p>}
              </section>

              <section className="card">
                <h2>Their details</h2>
                <dl className="facts">
                  <div><dt>Email</dt><dd><a href={`mailto:${who.email}`}>{who.email}</a></dd></div>
                  {who.phone && <div><dt>Phone</dt><dd>{who.phone}</dd></div>}
                  {linkedinUrl && <div><dt>LinkedIn</dt><dd><a href={linkedinUrl} target="_blank" rel="noopener nofollow noreferrer">View their profile<span className="sr"> (opens in a new tab)</span></a></dd></div>}
                  <div><dt>Role</dt><dd>{who.profession ?? "Not given"}</dd></div>
                  <div><dt>Licensed in</dt><dd>{who.licensed_provinces?.length ? who.licensed_provinces.join(", ") : "Not given"}</dd></div>
                  <div><dt>Experience</dt><dd>{who.years_experience ?? "Not given"}</dd></div>
                  <div><dt>Available from</dt><dd>{who.available_from ? longDate(who.available_from) : "Not given"}</dd></div>
                  {who.moving_to && <div><dt>Moving to Canada</dt><dd>Planning to move to Canada, to {who.moving_to}. Kestrel does not check work status, visas or registration.</dd></div>}
                  <div><dt>Applied</dt><dd>{longDate(a.created_at)}</dd></div>
                  <div><dt>May keep details for future roles</dt><dd>{a.keep_details ? "Yes" : "No"}</dd></div>
                </dl>
                {!skills && match && <p className="help">Skills not shared by the candidate. This job lists {match.total} must-have{match.total === 1 ? "" : "s"}, so ask about them if they matter.</p>}
                {skills && skillsCount(skills) > 0 && (
                  <div className="skillsbox">
                    <h3>Skills</h3>
                    <p className="help">{SKILLS_NOT_VERIFIED}.</p>
                    {match && <p><strong>{matchText(match)}</strong>{match.names.length > 0 ? `: ${match.names.join(", ")}` : ""}</p>}
                    <dl className="facts">
                      {skills.software.length > 0 && <div><dt>Practice software</dt><dd>{skills.software.join(", ")}</dd></div>}
                      {skills.groups.map((g) => <div key={g.label}><dt>{g.label}</dt><dd>{g.names.join(", ")}</dd></div>)}
                    </dl>
                  </div>
                )}
                {a.cv_filename && (
                  <>
                    <p><a className="btn sm" href={`/clinic/applications/${a.id}/cv`}>Download their resume ({a.cv_filename})</a></p>
                    <p className="help">Kestrel checks resumes for macros and scripts, but cannot promise any file is safe. Open it in your usual PDF or Word viewer, and if anything looks wrong, close it and use Report on the job page.</p>
                  </>
                )}
              </section>

              <RegisterCheck candidateName={who.name} profession={who.profession} licence={who.licence ? { province: who.licence.province ?? null, number: who.licence.number ?? null, does: (who.licence.does ?? []).filter((d): d is Does => (DOES as readonly string[]).includes(d)), notYet: Boolean(who.licence.notYet) } : null} />

              <section className="card">
                <h2>History</h2>
                <ul className="tl">
                  {history.map((h, i) => (
                    <li key={`${h.status}-${h.created_at}`} className={i === history.length - 1 ? "now" : ""}>
                      <strong>{APP_LABELS[h.status as AppStatus] ?? h.status}</strong>
                      <span className="meta">{longDate(h.created_at)}</span>
                      {h.note && <span className="meta">{h.note}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="stackcards">
              <section className="card">
                <h2>Update this application</h2>
                {editor ? <StatusForm id={a.id} current={a.status} keepDetails={a.keep_details} clinicName={a.clinic_name} /> : <p className="help">{VIEW_ONLY_TEXT}</p>}
              </section>
              <section className="card">
                <NoteForm id={a.id} initial={noteRow?.note ?? ""} addOnly={!editor} />
              </section>
            </aside>
          </div>
        </div>
      </main>
      <AppFooter />
    </>
  );
}
