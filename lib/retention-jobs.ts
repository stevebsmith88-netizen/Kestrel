// The daily deletion for ended jobs (migration 0064, CLAUDE.md item 26): applications and the resume copy sent with each go 2 years after the job
// ended, then the job post goes 3 years after it ended. A job that went live again has no ended date, so its clock starts over. Pay is kept
// anonymously by year by the database itself when the job is deleted (the pay_history table), and payment records are never touched here.
// Written against a small database shape so it can be tested with a stand in. Safe to run twice and works in small batches.

type Row = Record<string, unknown>;
type Result = { data: Row[] | null; error: { message: string } | null };
// What this file needs from the database client, as the Supabase client provides it.
export type RetentionDb = {
  from(table: string): {
    select(columns: string): {
      lt(column: string, value: string): { limit(n: number): PromiseLike<Result> };
      in(column: string, values: string[]): PromiseLike<Result>;
    };
    delete(): { in(column: string, values: string[]): PromiseLike<{ error: { message: string } | null }> };
  };
  storage: { from(bucket: string): { remove(paths: string[]): PromiseLike<unknown> } };
};

export const APPLICATION_BATCH = 500;
export const JOB_BATCH = 200;

export async function deleteEndedJobData(db: RetentionDb, cut: { applicationsAfterJobEnded: string; jobPostsAfterEnded: string }): Promise<{ applications: number; jobs: number; errors: string[] }> {
  const out = { applications: 0, jobs: 0, errors: [] as string[] };

  // 1. Applications on a job that ended more than 2 years ago, and the copy of the resume sent with each.
  const apps = await db.from("applications").select("id, cv_path, jobs!inner(ended_at)").lt("jobs.ended_at", cut.applicationsAfterJobEnded).limit(APPLICATION_BATCH);
  if (apps.error) out.errors.push(`applications: ${apps.error.message}`);
  else if (apps.data?.length) {
    const files = apps.data.map((a) => a.cv_path).filter((p): p is string => typeof p === "string" && p.length > 0);
    if (files.length) await db.storage.from("cvs").remove(files);
    const gone = await db.from("applications").delete().in("id", apps.data.map((a) => String(a.id)));
    if (gone.error) out.errors.push(`applications: ${gone.error.message}`);
    else out.applications = apps.data.length;
  }

  // 2. Job posts that ended more than 3 years ago, but never one that still has an application on it (those go first, above).
  const jobs = await db.from("jobs").select("id").lt("ended_at", cut.jobPostsAfterEnded).limit(JOB_BATCH);
  if (jobs.error) out.errors.push(`jobs: ${jobs.error.message}`);
  else if (jobs.data?.length) {
    const ids = jobs.data.map((j) => String(j.id));
    const held = await db.from("applications").select("job_id").in("job_id", ids);
    if (held.error) out.errors.push(`jobs: ${held.error.message}`);
    else {
      const busy = new Set((held.data ?? []).map((a) => String(a.job_id)));
      const free = ids.filter((id) => !busy.has(id));
      if (free.length) {
        const gone = await db.from("jobs").delete().in("id", free);
        if (gone.error) out.errors.push(`jobs: ${gone.error.message}`);
        else out.jobs = free.length;
      }
    }
  }
  return out;
}
