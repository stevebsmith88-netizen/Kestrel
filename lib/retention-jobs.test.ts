// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { deleteEndedJobData, type RetentionDb } from "./retention-jobs.ts";
import { retentionCutoffs } from "./retention.ts";

type Row = Record<string, unknown>;
// A stand in database: jobs with ended dates, and applications on them. `broken` lists tables that fail, as before the SQL is run.
function fake(jobs: Row[], applications: Row[], broken: string[] = []) {
  const removed: string[] = [];
  const db = {
    jobs: [...jobs],
    applications: [...applications],
    from(table: string) {
      const self = db as unknown as { jobs: Row[]; applications: Row[] };
      const rows = () => self[table as "jobs" | "applications"];
      const fail = broken.includes(table) ? { message: "column does not exist" } : null;
      return {
        select(columns: string) {
          return {
            lt(column: string, value: string) {
              return {
                limit: async (n: number) => {
                  if (fail) return { data: null, error: fail };
                  if (table === "applications" && column === "jobs.ended_at") {
                    const old = new Set(self.jobs.filter((j) => j.ended_at && String(j.ended_at) < value).map((j) => j.id));
                    return { data: self.applications.filter((a) => old.has(a.job_id)).slice(0, n), error: null };
                  }
                  return { data: rows().filter((r) => r[column] && String(r[column]) < value).slice(0, n), error: null };
                },
              };
            },
            in: async (column: string, values: string[]) => (fail ? { data: null, error: fail } : { data: rows().filter((r) => values.includes(String(r[column]))).map((r) => (columns === "job_id" ? { job_id: r.job_id } : r)), error: null }),
          };
        },
        delete() {
          return {
            in: async (column: string, values: string[]) => {
              if (fail) return { error: fail };
              (self as Record<string, Row[]>)[table] = rows().filter((r) => !values.includes(String(r[column])));
              return { error: null };
            },
          };
        },
      };
    },
    storage: { from: () => ({ remove: async (paths: string[]) => void removed.push(...paths) }) },
  };
  return { db: db as unknown as RetentionDb & { jobs: Row[]; applications: Row[] }, removed };
}

const now = new Date("2029-01-01T12:00:00Z");
const cut = retentionCutoffs(now);

test("applications go 2 years after the job ended, with their resume copy, and a younger one stays", () => {
  const { db, removed } = fake(
    [{ id: "j1", ended_at: "2026-06-01T00:00:00Z" }, { id: "j2", ended_at: "2027-06-01T00:00:00Z" }, { id: "j3", ended_at: null }],
    [{ id: "a1", job_id: "j1", cv_path: "u/a1.pdf" }, { id: "a2", job_id: "j2", cv_path: "u/a2.pdf" }, { id: "a3", job_id: "j3", cv_path: null }],
  );
  return deleteEndedJobData(db, cut).then((r) => {
    assert.equal(r.applications, 1);
    assert.deepEqual(removed, ["u/a1.pdf"]);
    assert.deepEqual(db.applications.map((a) => a.id), ["a2", "a3"]);
  });
});

test("a job that is live again has no ended date, so its applications stay", async () => {
  const { db } = fake([{ id: "j1", ended_at: null }], [{ id: "a1", job_id: "j1", cv_path: null }]);
  const r = await deleteEndedJobData(db, cut);
  assert.equal(r.applications, 0);
  assert.equal(db.applications.length, 1);
});

test("a job post goes 3 years after it ended, but never while an application is still on it", async () => {
  // 501 applications on one old job: a day's batch is 500, so the job has to wait for the next day.
  const many = Array.from({ length: 501 }, (_, i) => ({ id: `a${i}`, job_id: "oldbusy", cv_path: null }));
  const { db } = fake([{ id: "old", ended_at: "2025-06-01T00:00:00Z" }, { id: "oldbusy", ended_at: "2025-06-01T00:00:00Z" }, { id: "recent", ended_at: "2027-06-01T00:00:00Z" }], many);
  const first = await deleteEndedJobData(db, cut);
  assert.equal(first.applications, 500);
  assert.equal(first.jobs, 1, "only the job with no applications left goes");
  assert.deepEqual(db.jobs.map((j) => j.id).sort(), ["oldbusy", "recent"]);
  const second = await deleteEndedJobData(db, cut);
  assert.equal(second.applications, 1);
  assert.equal(second.jobs, 1);
  assert.deepEqual(db.jobs.map((j) => j.id), ["recent"]);
});

test("running it twice changes nothing more", async () => {
  const { db } = fake([{ id: "j1", ended_at: "2025-01-01T00:00:00Z" }], []);
  await deleteEndedJobData(db, cut);
  const again = await deleteEndedJobData(db, cut);
  assert.deepEqual([again.applications, again.jobs], [0, 0]);
});

test("before the SQL is run it reports the problem and deletes nothing", async () => {
  const { db } = fake([{ id: "j1", ended_at: "2025-01-01T00:00:00Z" }], [{ id: "a1", job_id: "j1", cv_path: null }], ["applications", "jobs"]);
  const r = await deleteEndedJobData(db, cut);
  assert.equal(r.errors.length, 2);
  assert.equal(db.jobs.length, 1);
});
