import type { Metadata } from "next";
import Link from "next/link";
import AppFooter from "@/components/AppFooter";
import SiteHeader from "@/components/SiteHeader";
import { shareMetadata } from "@/lib/share";

// Saved once and shown to everyone, then built again at most every 5 minutes (audit P1-10). force-static means that even if something on
// the page tried to read who is visiting, it would see nobody, so a saved page can never hold anything about a person. The rebuild brings
// in scheduled blog posts on their date, and the launch switch, which the header checks every 5 minutes (lib/launch.ts).
export const revalidate = 300;
export const dynamic = "force-static";

export const metadata: Metadata = shareMetadata({
  title: "Privacy policy",
  description: "How Kestrel Eye Care Jobs collects, uses and protects your personal information.",
  path: "/privacy",
});

const UPDATED = "29th November 2026";
const EMAIL = "privacy@eyecarejobs.ca";

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="legal">
        <div className="wrap legal-wrap">
          <h1>Privacy policy</h1>
          <p className="updated">Last updated {UPDATED}</p>

          <p>
            Kestrel Eye Care Jobs (&quot;Kestrel&quot;, &quot;we&quot; or &quot;us&quot;) is building a job board for eye care across Canada.
            This policy explains what personal information we collect when you join our waitlist, create an account or use this website, why we
            collect it, and the choices you have. We follow Canada&apos;s Personal Information Protection and Electronic
            Documents Act (PIPEDA) and Canada&apos;s anti-spam law (CASL).
          </p>

          <h2>Who we are and how to reach us</h2>
          <p>
            Kestrel Eye Care Jobs<br />
            Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p>Our privacy officer looks after questions about this policy and about your personal information.</p>

          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>What you give us on the waitlist form:</strong> your first name, your last name (optional), your email address,
              whether you are a clinic or looking for a role, your clinic name (clinics only), your role, and your province or
              territory. We then email you a link to confirm that the address is yours, and we keep the date you confirmed it.
            </li>
            <li>
              <strong>If you create an account:</strong> your name, your email address and whether you are a candidate or a clinic.
            </li>
            <li>
              <strong>If you tell us you would like to work for a clinic or company that is not on Kestrel:</strong> the name you
              type, and the town, province and website if you add them, kept with your account. We use it to see how many people are asking
              about each clinic. We do not share your name or details with the clinic. If we contact a clinic, we say only that a candidate
              has asked about it.
            </li>
            <li>
              <strong>If you save a job:</strong> which jobs you saved, so you can find them again under Saved jobs. A clinic is never told
              who saved its job, and we show it no list. You can remove a saved job at any time.
            </li>
            <li>
              <strong>If you follow a clinic or company:</strong> which clinics and companies you follow, kept with your account. We use it
              to email you when they post a new job, in the same daily email as your job alerts. A clinic is never told who follows it, and
              we show it no list of followers. You can unfollow at any time under Job alerts.
            </li>
            <li>
              <strong>If you sign in with Google:</strong> Google tells us your name and email address. We never see your Google password.
            </li>
            <li>
              <strong>If you are a candidate:</strong> the details you add to your profile (your role, where you are licensed,
              your experience, when you are available, a phone number and a LinkedIn profile address if you choose to give them), the resume you upload, and the
              cover letters and applications you send. If you choose <strong>Fill in from my resume</strong>, our own server reads
              the text of your resume once to suggest answers for your profile. It does this with fixed rules, not AI, it does not
              keep the text, and it does not send it to any other service. Nothing from it is saved unless you tick it and save.
            </li>
            <li>
              <strong>Optional links to your pages online:</strong> a clinic or company can add its Instagram, Facebook and LinkedIn page to
              its profile, and these show as small icons on its public page. A candidate can add their own LinkedIn profile, which a clinic
              sees only with an application the candidate sends to it, as it was the day they applied.
            </li>
            <li>
              <strong>A clinic or company logo:</strong> an optional picture the owner uploads. It is public, shown on the clinic&apos;s page, job
              pages and job cards once a job has been approved. We resize it and remove any hidden details such as location, and delete it when the
              owner removes it or deletes the account. Clinics should upload their own logo only, with no photos of patients.
            </li>
            <li>
              <strong>Skills you list:</strong> tests and equipment you can use, dispensing and contact lens skills, languages, and the practice
              software you know, all chosen from a list. They are private to you, and we use the software only to put matching jobs higher in your
              list. If you switch on sharing, a clinic sees them only inside an application you have sent it, marked as listed by you and not
              verified by Kestrel. They are read from your profile at the moment the clinic looks, not copied, so switching sharing off or
              deleting your account takes them away at once. If a job lists must-haves, the clinic also sees how many of them you have listed, for example 4 of 5, never used to rank or hide anyone.
            </li>
            <li>
              <strong>If you tick that you are planning to move to Canada:</strong> that you are planning to move, and the province or territory
              you plan to move to. A clinic sees it only with an application you send to it, as it was the day you applied, together with
              your Available from date if you gave one. Kestrel does not check work status, visas or registration, and does not ask which
              country you live in now. You can untick it at any time.
            </li>
            <li>
              <strong>If you are an optometrist or optician and give your registration number:</strong> the number your College issued you,
              the province or territory, and for opticians what you are registered to do (eyeglasses, contact lenses or both). You enter it
              and Kestrel does not check it, and does not look it up in any College register. A clinic sees it only with an application you
              send to it, as it was the day you applied, and can check it on the College&apos;s own register. Some jobs ask for it before you
              can apply, and you can say instead that you are not registered yet.
            </li>
            <li>
              <strong>Also for candidates, private to you:</strong> your home town and province, how far you would travel, the provinces and
              types of work you would consider, other roles you would consider, the lowest pay you would accept and whether that is by the hour or the year, whether you
              prefer an independent or a corporate practice, the practice software you know,
              and the jobs you mark &quot;Not interested&quot;. We use these only to build your <strong>Recommended for you</strong> list.
              Clinics never see your preferences, your lowest pay or your town. A clinic sees only what is
              listed on the apply page when you send an application. You can change your preferences in your profile, you can ask us to remove anything else by email, and all of it is in the copy of your information you can download.
            </li>
            <li>
              <strong>Your inbox:</strong> the messages Kestrel sends to you inside your account, such as an update on an application,
              and whether you have read them. <strong>Your name:</strong> we keep the date you last changed your name, because a change starts a 30 day hold before the next one.
            </li>
            <li>
              <strong>If you are a clinic:</strong> your clinic&apos;s name, location, website and description, the job posts you
              write, and the private email address where you want to receive alerts.
            </li>
            <li>
              <strong>Job alerts:</strong> the roles, provinces and type of practice you choose, and how often you want an email.
            </li>
            <li>
              <strong>If you report a job:</strong> what you tell us about it and, only if you choose to give it, your email address so we can write back.
            </li>
            <li>
              <strong>A record of your consent:</strong> the exact wording you agreed to, and the date and time you agreed.
            </li>
            <li>
              <strong>Basic technical information:</strong> when you visit, our hosting provider records standard details such as
              your IP address, browser and the time of your visit. This is used for security and to keep the site running.
            </li>
          </ul>
          <p>
            We do not currently use advertising cookies or tracking tools on this site. We do count how many times each job
            page is viewed and how many times Apply is pressed, so clinics can see how their posts are doing. These counts
            are kept for each job and each day, without cookies, and do not record who you are. If you join the waitlist, we also
            save how your visit began: the website that sent you, the page you landed on and any campaign tag in the link you
            clicked. This helps us learn which of our pages and links are useful. It is held in your browser only until you close
            the tab, and is sent to us only if you press the join button. If our approach changes, we
            will update this policy and ask for your consent where the law requires it.
          </p>

          <h2>Why we collect it</h2>
          <ul>
            <li>
              To add you to our waitlist and email you about Kestrel Eye Care Jobs: launch news, product updates and offers, and,
              for accounts, tips for getting started. Job alerts are separate: they are emails you set up yourself.
            </li>
            <li>To run your account, let candidates apply to jobs, and let clinics review the applications they receive.</li>
            <li>To keep a record of your consent, as Canadian law requires.</li>
            <li>To keep the website secure and working.</li>
          </ul>
          <p>We will not use your details for a different purpose without asking you first.</p>

          <h2>Your consent and unsubscribing</h2>
          <p>
            <strong>News and offers.</strong> We send launch news, product updates and offers only if you ticked the consent box. You can withdraw your consent at any time by emailing{" "}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or replying to any email from us. We will act on your request within 10
            business days. Every marketing email we send will include an unsubscribe link.
          </p>
          <p>
            <strong>Emails about your account or an application.</strong> These are sent whether or not you ticked the consent box, because you need them to use Kestrel.
            They include the link to confirm your email address, a password reset, an update on an application you sent, and a new applicant for a clinic. The job alerts you set up yourself keep coming until you delete the alert or turn off job alert emails. Job alert emails and news, tips and offers are separate choices. Each kind of email has its own unsubscribe link, which stops that kind only, and the unsubscribe page also offers to stop everything.
            Kestrel also has a short series of tips for getting started, for new accounts. They go only to people who ticked the consent box, and they are switched off today, so nobody is sent them.
          </p>
          <p>
            If you unsubscribe, we keep your email address and the date on a suppression list so that we do not email you again
            by mistake.
          </p>

          <h2>Who we share it with</h2>
          <p>
            We do not sell your personal information. We use a small number of service providers to run Kestrel. They handle
            your information only to provide their service to us:
          </p>
          <ul>
            <li>Supabase, which hosts our database and stored resumes in Canada.</li>
            <li>Vercel, which hosts our website.</li>
            <li>Resend, which sends our emails, such as sign up confirmations and application updates.</li>
            <li>Google, if you choose to sign in with it. Google is told when you sign in to Kestrel, and handles your sign in under its own privacy policy.</li>
            <li>Cloudflare, whose Turnstile security check on our forms tells real people from robots. It looks at signals from your browser, such as how it behaves, and does not need you to solve a puzzle in most cases.</li>
            <li>Anthropic, whose AI helps clinics write job ads. It sees what a clinic types in, up to 8 of that clinic&apos;s earlier ads, and text from the clinic&apos;s own public website if the clinic gave one. Our admin tools also send it the text of a clinic&apos;s public careers page and web searches about clinics that are hiring. It never receives candidate information.</li>
          </ul>
          <p>
            <strong>Clinics.</strong> When you apply to a job, the clinic that posted it can see your application: your cover letter,
            your resume and the details you chose to give, as they were when you applied. It cannot see your profile otherwise, and
            clinics never see applications that were sent to other clinics. &quot;The clinic&quot; means its owner and up to 4 people the owner
            has invited to its team on Kestrel; the owner chooses who, and can remove them at any time.
          </p>
          <p>
            <strong>Candidates.</strong> Clinic email addresses are never shown on job posts. Candidates apply to a clinic through Kestrel.
          </p>
          <p>
            <strong>Kestrel&apos;s team, when a clinic asks for help.</strong> A clinic&apos;s owner can ask us for help from their account and, if they choose, let our
            team see and change the clinic&apos;s account for up to 7 days, or until the request is closed. During that time we can see the clinic&apos;s
            profile, its team&apos;s names, email addresses and access, open invitations, its job posts and how many people applied to each. We cannot see
            applicants&apos; resumes, cover letters or the clinic&apos;s private notes. Every change we make is recorded, and the owner is told. The owner can
            end our access at any time.
          </p>
          <p>We may also disclose information when the law requires it.</p>

          <h2>If you unsubscribe</h2>
          <p>
            We keep your email address, and nothing else about the email, on a do not email list, so that we honour your request in future. Even if you or your clinic
            post another job or join again by mistake, we will not send you marketing email. We will still send emails about an account or application you have, such
            as a new applicant or a password reset.
          </p>

          <h2>Where your information is kept</h2>
          <p>
            Your details, resume and applications are stored in a database and a private file store hosted in Canada. Our website
            hosting provider, our email provider, our AI provider and our security check provider are based in the United States and may handle requests, and the emails we
            send you, on servers outside Canada. While your information is there, it may be subject to the laws of that country.
          </p>

          <h2>How long we keep it</h2>
          <ul>
            <li><strong>Waitlist sign ups never confirmed:</strong> deleted after 30 days. A confirmed sign up is kept while you are on the list.</li>
            <li><strong>Your account, profile and resume:</strong> kept while your account is open. You can replace or delete your resume in your profile at any time.</li>
            <li><strong>Messages in your Kestrel inbox:</strong> deleted after 12 months.</li>
            <li><strong>Applications, and the copy of your resume sent with each:</strong> kept for 2 years after the job ends (it closes, expires or is filled), then deleted. A job that is renewed and goes live again starts that 2 years again from when it next ends.</li>
            <li><strong>&quot;Keep my details for future roles&quot;:</strong> if you tick this when you apply, the clinic may keep your application to consider you for later roles for 12 months. You can ask the clinic, or us, to remove it at any time.</li>
            <li><strong>Job posts as published:</strong> kept for 3 years after the job ends, then deleted. Before a post is deleted we save its pay range, role, province and year on their own, with nothing that names the clinic, the job or anyone who applied, so we can show how pay moves from year to year. That record is kept.</li>
            <li><strong>Payment and invoice records, once we take payments:</strong> kept for 6 years, because Canadian tax rules ask for it. They are not deleted when a job or an application is.</li>
            <li><strong>Reports about a job, and claims of a listing:</strong> deleted after 2 years.</li>
            <li><strong>Jobs you saved:</strong> kept while your account is open, and deleted with it. A saved job also goes when the clinic deletes the job.</li>
            <li><strong>Clinics and companies you follow:</strong> kept while your account is open, and deleted with it.</li>
            <li><strong>Clinics you told us you would like to work for:</strong> kept while your account is open, and deleted with it.</li>
            <li><strong>Help requests and feedback you send us, and the record of changes we made to a clinic&apos;s account at its request:</strong> deleted after 2 years.</li>
          </ul>
          <p>
            If you delete your account, we delete your profile, your resume and your applications, apart from a minimal record that we received
            and carried out your request, and the suppression record described above. A clinic that has already received your application may
            have kept its own copy of what you sent it, and you can ask us to ask that clinic to remove it.
          </p>
          <p>
            If a clinic deletes its account or a job, you keep your own record of the application you sent, marked closed, and we tell you
            in your inbox. The clinic can no longer see it, and its private notes about you are deleted. Your record is deleted 2 years later.
          </p>

          <h2>How we protect it</h2>
          <p>
            We limit who can see your details, store them in a database with restricted access, keep resumes in a private store that
            can only be opened through a link that works for 1 minute, use encrypted connections (HTTPS), and keep our access
            keys out of the website&apos;s public code. No system is perfectly secure. The page <Link href="/security">How we protect your data</Link> says more. If a breach
            creates a real risk of significant harm to you, we will tell you and the Office of the Privacy Commissioner of
            Canada.
          </p>

          <h2>Your rights</h2>
          <p>
            You can ask to see the personal information we hold about you, ask us to correct it, ask us to delete it, or
            withdraw your consent. You can download a copy of your information and delete your account yourself on the Account page, or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We may need to confirm who you are first. If
            you are not satisfied with our response, you can contact the{" "}
            <a href="https://www.priv.gc.ca" rel="noopener noreferrer">Office of the Privacy Commissioner of Canada</a>.
          </p>

          <h2>Changes to this policy</h2>
          <p>
            We will update this page as Kestrel grows, for example when we start taking payments. The date at
            the top shows the latest version. If a change affects how we use your information in a way you have not agreed to,
            we will ask for your consent first.
          </p>
        </div>
      </main>
      <AppFooter />
    </>
  );
}
