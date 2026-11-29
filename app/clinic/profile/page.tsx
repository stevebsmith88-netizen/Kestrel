import type { Metadata } from "next";
import AppBar from "@/components/AppBar";
import AppFooter from "@/components/AppFooter";
import ClinicProfileForm from "@/components/ClinicProfileForm";
import { requireRole } from "@/lib/auth";
import { getMyClinics, getMyEmployer } from "@/lib/clinic";
import LocationPicker from "@/components/LocationPicker";
import { PublicPageButton, PublicPageNote } from "@/components/PublicPageLink";
import { clinicHrefFor } from "@/lib/public-clinics";
import { practiceLabel } from "@/lib/jobs";
import { OWNER_ONLY_TEXT } from "@/lib/team";
import { socialLinksFrom } from "@/lib/social-links";
import ClinicLogoCard from "@/components/ClinicLogoCard";
import { logoReady } from "@/lib/logo-columns";
import { supabaseAdmin } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Clinic profile | Kestrel Eye Care Jobs", robots: { index: false } };

export const dynamic = "force-dynamic";

export default async function ClinicProfile({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const session = await requireRole("clinic");
  const { from } = await searchParams;
  const employer = await getMyEmployer(session.userId);
  const clinics = employer ? await getMyClinics(session.userId) : [];
  const publicHref = employer ? await clinicHrefFor(employer.id) : null;
  // The logo (migration 0067): shown to the owner only, and only once the database has the column.
  const showLogo = Boolean(employer && employer.level === "owner" && (await logoReady()));
  const logoRow = showLogo && employer ? await supabaseAdmin()?.from("employers").select("logo_path").eq("id", employer.id).maybeSingle() : null;
  const logoPath = (logoRow?.data as { logo_path?: string | null } | null)?.logo_path ?? null;
  return (
    <>
      <AppBar session={session} current="/clinic/profile" />
      <main id="main" tabIndex={-1} className="app">
        <div className="wrap narrow">
          <div className="pagehead">
            <h1>{employer ? "Your clinic" : "Set up your clinic"}</h1>
            <PublicPageButton href={publicHref} />
          </div>
          {employer && <LocationPicker clinics={clinics} current={employer.id} back="/clinic/profile" />}
          {employer && <PublicPageNote href={publicHref} supplier={employer.practice_type === "supplier"} />}
          {!employer && from === "post" && (
            <p className="note" role="status"><strong>You must set up your clinic before posting a job.</strong> It takes about 2 minutes. When you save it, you can post your first job straight away.</p>
          )}
          {employer && employer.level !== "owner" ? (
            <>
              <p className="lede2">This is what candidates see on your clinic&apos;s job posts. {OWNER_ONLY_TEXT}</p>
              <dl className="facts card">
                <div><dt>Name</dt><dd>{employer.clinic_name}</dd></div>
                <div><dt>Type</dt><dd>{practiceLabel(employer.practice_type)}</dd></div>
                <div><dt>Location</dt><dd>{employer.city}, {employer.province}</dd></div>
                {employer.website && <div><dt>Website</dt><dd>{employer.website}</dd></div>}
                {employer.about && <div className="wide"><dt>About</dt><dd className="adbody">{employer.about}</dd></div>}
                {socialLinksFrom(employer).map((s) => <div key={s.key}><dt>{s.name}</dt><dd>{s.url}</dd></div>)}
              </dl>
            </>
          ) : (
            <>
              <p className="lede2">This is what candidates see on your job posts, apart from your alert email, which stays private.</p>
              <ClinicProfileForm initial={employer} signUpEmail={session.email} />
              {showLogo && employer && <ClinicLogoCard path={logoPath} name={employer.clinic_name} supabaseUrl={process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""} />}
            </>
          )}
        </div>
      </main>
      <AppFooter />
    </>
  );
}
