"use client";

import { useServerForm } from "@/components/useServerForm";
import { removeClinicLogo, uploadClinicLogo } from "@/lib/clinic-logo-actions";
import { logoUrl } from "@/lib/clinic-logo";

// The owner's place to add, replace or remove the clinic's logo. Candidates see it on job cards, job pages and the public page, once a job is approved.
export default function ClinicLogoCard({ path, name, supabaseUrl }: { path: string | null; name: string; supabaseUrl: string }) {
  const { state, pending, submit } = useServerForm(uploadClinicLogo);
  return (
    <section className="card" aria-labelledby="logo-h">
      <h2 id="logo-h">Your logo</h2>
      {path ? (
        <div className="file">
          <img className="cliniclogo" src={logoUrl(path, supabaseUrl)} alt={`${name} logo`} width={64} height={64} />
          <div className="filemain"><strong>Logo saved</strong></div>
          <form action={removeClinicLogo}><button type="submit" className="linkbtn">Remove</button></form>
        </div>
      ) : (
        <p className="help">No logo yet. Candidates see your name until you add one.</p>
      )}
      <form onSubmit={submit} noValidate className="uploadform">
        <label className="lab" htmlFor="logo-file">{path ? "Replace your logo" : "Upload your logo"}</label>
        <input id="logo-file" name="logo" type="file" accept="image/png,image/jpeg,image/webp" />
        <p className="help">PNG, JPG or WebP, up to 4 MB. It is resized, and hidden details such as location are removed. Logos are public. Use your own logo only, with no photos of patients.</p>
        {state.error && <p className="err form-err" role="alert">{state.error}</p>}
        {state.message && <p className="ok-msg" role="status">{state.message}</p>}
        <button type="submit" className="btn sm" disabled={pending}>{pending ? "Uploading" : "Upload"}</button>
      </form>
      <p className="help">It shows on your public page, your job pages and job cards once a job of yours is approved. It does not show on a found listing that has not been claimed.</p>
    </section>
  );
}
