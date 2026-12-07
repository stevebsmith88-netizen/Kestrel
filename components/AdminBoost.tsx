"use client";

import { useServerForm } from "@/components/useServerForm";
import { adminBoostJob, adminUnboostJob } from "@/lib/admin-boost-actions";
import { BOOST_DAYS } from "@/lib/featured";

// The Feature this job controls inside an Admin, Jobs row (Steve, 7th December 2026). Only shown for a live job.
export default function AdminBoost({ jobId, featuredUntil }: { jobId: string; featuredUntil: string | null }) {
  const boost = useServerForm(adminBoostJob);
  const unboost = useServerForm(adminUnboostJob);
  const on = Boolean(featuredUntil) && Date.parse(featuredUntil ?? "") > Date.now();
  return (
    <div className="adminboost">
      <h3>Feature this job</h3>
      <p className="help">
        {on ? `Featured until ${new Date(featuredUntil as string).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" })}. ` : ""}
        A featured job shows first on Newest with a Featured label. It never changes what the job says. Up to 5 at a time.
      </p>
      <form onSubmit={boost.submit} noValidate className="adminboost-form">
        <input type="hidden" name="jobId" value={jobId} />
        <div className="row">
          <label className="lab" htmlFor={`bd-${jobId}`}>For how long</label>
          <select id={`bd-${jobId}`} name="days" defaultValue="14">{BOOST_DAYS.map((d) => <option key={d} value={d}>{d} days</option>)}</select>
        </div>
        <div className="row grow">
          <label className="lab" htmlFor={`br-${jobId}`}>Why (saved in the record)</label>
          <input id={`br-${jobId}`} name="reason" type="text" maxLength={500} placeholder="For example: new clinic, hard to fill role" />
        </div>
        <div className="row"><button type="submit" className="btn sm" disabled={boost.pending}>{boost.pending ? "Saving" : on ? "Change" : "Feature"}</button></div>
      </form>
      {boost.state.error && <p className="err form-err" role="alert">{boost.state.error}</p>}
      {boost.state.message && <p className="ok-msg" role="status">{boost.state.message}</p>}
      {on && (
        <form onSubmit={unboost.submit} noValidate>
          <input type="hidden" name="jobId" value={jobId} />
          <button type="submit" className="btn sm ghost" disabled={unboost.pending}>{unboost.pending ? "Saving" : "End the feature now"}</button>
          {unboost.state.error && <p className="err form-err" role="alert">{unboost.state.error}</p>}
          {unboost.state.message && <p className="ok-msg" role="status">{unboost.state.message}</p>}
        </form>
      )}
    </div>
  );
}
