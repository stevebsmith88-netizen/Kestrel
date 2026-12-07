import { isFeatured } from "@/lib/featured";
import type { Metadata } from "next";
import { licenceRequiredFor } from "@/lib/licence";
import ClinicLogo from "@/components/ClinicLogo";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { jobPath, jobSlug } from "@/lib/job-url";
import AppFooter from "@/components/AppFooter";
import Icon from "@/components/Icon";
import InfoTip from "@/components/InfoTip";
import ApplyLink from "@/components/ApplyLink";
import JobViewBeacon from "@/components/JobViewBeacon";
import SiteHeader from "@/components/SiteHeader";
import { AI_SCREENING_EXPLAINER, answerLabel, employmentExplainer, EXISTING_VACANCY_EXPLAINER, employmentLabel, jobPostingJsonLd, longDate, practiceLabel } from "@/lib/jobs";
import { estimateText, payChips, payText } from "@/lib/job-pay";
import { TAG_GROUPS, tagsFromRow } from "@/lib/job-tags";
import { getLiveJob } from "@/lib/public-jobs";
import { isRenewed, newestDate } from "@/lib/renewed";
import { clinicHrefFor } from "@/lib/public-clinics";
import FollowButton from "@/components/FollowButton";
import SaveJobButton from "@/components/SaveJobButton";
import ViewApplicantsButton from "@/components/ViewApplicantsButton";
import { shareMetadata } from "@/lib/share";

// Saved and shared for up to 5 minutes (audit P1-10), and cleared at once when the job changes (lib/job-cache.ts). force-static means the
// page cannot see who is visiting, so it never holds anything about a person. A candidate whose profession does not fit is told on the
// apply page, which is built fresh for them (and the server refuses the application too).
export const revalidate = 300;
export const dynamic = "force-static";
export const generateStaticParams = () => [];

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://eyecarejobs.ca";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const job = await getLiveJob(id);
  if (!job) return { title: "Job not found | Kestrel Eye Care Jobs", robots: { index: false } };
  const where = `${job.city}, ${job.province}`;
  const clinic = job.employers?.clinic_name ?? "a clinic";
  return shareMetadata({
    title: `${job.title} at ${clinic}, ${where}`,
    shareTitle: `${job.title} at ${clinic}`,
    description: `${job.title} in ${where}. ${payText(job)}.`,
    path: jobPath(job),
  });
}

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getLiveJob(id);
  if (!job) notFound();
  // The old address (the id alone) and any address with out of date words go to the one right address, permanently, so search engines keep 1 page.
  if (id !== jobSlug(job)) permanentRedirect(jobPath(job));
  const clinic = job.employers;
  const clinicPage = await clinicHrefFor(job.employer_id);
  // Structured data is only added while the job is live, and it matches what is on the page. A found listing that the clinic
  // has not claimed gets none: the clinic's own page is the original, and Kestrel cannot know the moment the job is filled
  // (audit finding R19, decision (a)). It still shows on Kestrel and in Kestrel's own search.
  const unclaimedFound = job.is_seeded && !clinic?.claimed;
  const jsonLd = clinic && !unclaimedFound ? jobPostingJsonLd(job, clinic, SITE) : null;

  return (
    <>
      <SiteHeader />
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <main id="main" tabIndex={-1} className="jobpage">
        <JobViewBeacon jobId={job.id} />
        <div className="wrap">
          <p className="back"><Link href="/jobs">Back to all jobs</Link></p>
          <header className="jobhead">
            <h1>{job.title}</h1>
            {job.headline && <p className="headline">{job.headline}</p>}
            <p className="meta"><ClinicLogo clinic={clinic} size={36} />{clinicPage ? <Link href={clinicPage}>{clinic?.clinic_name}</Link> : clinic?.clinic_name} · {job.city}, {job.province}</p>
            <p className="chips">
              {isFeatured(job) && <span className="chip featured">Featured</span>}
              <span className="chip">{employmentLabel(job.employment_type)}</span>
              {(job.openings ?? 1) > 1 && <span className="chip">Hiring {job.openings}</span>}
              {payChips(job).map((c) => <span className="chip paychip" key={c}>{c}</span>)}
              <span className="chip">{practiceLabel(clinic?.practice_type)}</span>
              {job.work_arrangement === "field" && <span className="chip">Field based</span>}
            </p>
            {job.is_seeded && !clinic?.claimed && (
              <p className="seedlabel">Found on the clinic&apos;s website, not yet claimed. <Link href={`/jobs/${job.id}/claim`}>Is this your clinic? Claim this listing</Link></p>
            )}
            <p className="applytop"><a href="#apply" className="btn sm">Apply</a></p>
          </header>

          <div className="jobgrid">
            <div className="jobmain">
              <section className="card">
                <h2>About the job</h2>
                <div className="adbody">{job.description}</div>
                {clinic?.about && (
                  <>
                    <h2>About {clinic.clinic_name}</h2>
                    <div className="adbody">{clinic.about}</div>
                  </>
                )}
                {clinicPage && (
                  <p className="clinicbtns"><Link href={clinicPage} className="btn sm ghost">More about {clinic?.clinic_name} and all its jobs</Link> <FollowButton employerId={job.employer_id} name={clinic?.clinic_name ?? "this clinic"} /></p>
                )}
              </section>
              <section className="card jobfacts">
                <h2>Job facts</h2>
                <dl className="facts">
                  <div className="wide"><dt>Pay</dt><dd>{payText(job)}</dd></div>
                  {estimateText(job) && <div className="wide"><dt>Yearly estimate</dt><dd>{estimateText(job)}</dd></div>}
                  <div><dt>Type</dt><dd>{employmentLabel(job.employment_type)}{employmentExplainer(job.employment_type) && <InfoTip label={employmentLabel(job.employment_type)} text={employmentExplainer(job.employment_type) as string} />}</dd></div>
                  {TAG_GROUPS.map((g) => {
                    const names = tagsFromRow(job)[g.key];
                    return names.length > 0 ? <div key={g.key}><dt>{g.label}</dt><dd>{names.join(", ")}</dd></div> : null;
                  })}
                  {(job.must_haves ?? []).length > 0 && <div className="wide"><dt>Must have</dt><dd>{(job.must_haves ?? []).join(", ")}</dd></div>}
                  {job.pay_extras && <div><dt>Also part of the pay</dt><dd>{job.pay_extras}</dd></div>}
                  <div><dt>{job.work_arrangement === "field" ? "Based in" : "Location"}</dt><dd>{job.city}, {job.province}</dd></div>
                  {job.work_arrangement === "field" && job.territory && <div><dt>Area covered</dt><dd>{job.territory}</dd></div>}
                  <div><dt>Existing vacancy</dt><dd>{answerLabel(job.is_existing_vacancy)}<InfoTip label="Existing vacancy" text={EXISTING_VACANCY_EXPLAINER} /></dd></div>
                  <div><dt>Uses AI to screen candidates</dt><dd>{answerLabel(job.uses_ai_screening)}<InfoTip label="Uses AI to screen candidates" text={AI_SCREENING_EXPLAINER} /></dd></div>
                  <div><dt>{isRenewed(job) ? "First posted" : "Posted"}</dt><dd>{longDate(job.posted_at)}</dd></div>
                  {isRenewed(job) && <div><dt>Renewed</dt><dd>{longDate(new Date(newestDate(job)).toISOString())}<InfoTip label="Renewed" text="The clinic is still hiring and extended this post. It keeps its first posting date, and moves back up the list." /></dd></div>}
                  <div><dt>Closes</dt><dd>{longDate(job.expires_at)}</dd></div>
                </dl>
              </section>
            </div>

            <aside className="jobaside">
              <ViewApplicantsButton jobId={job.id} />
              <section className="card applybox" id="apply">
                <h2>Apply</h2>
                {job.apply_method === "external" && job.apply_url ? (
                  <>
                    <p>Applications are made on the clinic&apos;s own website.</p>
                    <ApplyLink jobId={job.id} href={job.apply_url} external>Apply on the clinic&apos;s website<span className="sr"> (opens in a new tab)</span></ApplyLink>
                  </>
                ) : (
                  <>
                    <p>Use your saved resume and, if you like, a short cover note. It takes about a minute, and you can follow your application as the employer reviews it.</p>
                    <p className="help">Your profile stays private. The clinic sees only what you send with this application.</p>
                    {licenceRequiredFor(job.role_category, job) && <p className="help">This job asks for your College registration number when you apply, or you can say you are not registered yet.</p>}
                    <ApplyLink jobId={job.id} href={`/jobs/${job.id}/apply`}>Quick Apply</ApplyLink>
                  </>
                )}
                <p className="savewrap"><SaveJobButton jobId={job.id} /></p>
              </section>
              <div className="reportbox">
                <p className="reportlink"><Link href={`/jobs/${job.id}/report`}><Icon name="warning" />Report this job</Link></p>
                <p className="reportpolicy"><Link href="/fake-jobs">How we handle reports of fake jobs</Link></p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <AppFooter />
    </>
  );
}
