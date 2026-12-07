// Featured jobs (Steve, 7th December 2026). A job is featured while its `featured_until` date is in the future, so a boost ends by itself.
// Featured jobs are shown first on Newest, with a "Featured" label, and never change what a job says or hide any other job. Kept free of app
// imports so it can be tested on its own (lib/featured.test.ts).

// At most this many jobs are featured at once, so the top of the list stays about the jobs. It is also how many are pinned above page 1.
export const MAX_FEATURED = 5;
// How long an admin boost can run, in days.
export const BOOST_DAYS = [7, 14, 30] as const;

type Dated = { featured_until?: string | null };

export function isFeatured(job: Dated, now: number = Date.now()): boolean {
  const until = Date.parse(job.featured_until ?? "");
  return Number.isFinite(until) && until > now;
}

export function parseBoostDays(value: unknown): (typeof BOOST_DAYS)[number] | null {
  const n = Number(value);
  return (BOOST_DAYS as readonly number[]).includes(n) ? (n as (typeof BOOST_DAYS)[number]) : null;
}

export function boostEnd(days: number, from: Date = new Date()): Date {
  return new Date(from.getTime() + days * 24 * 60 * 60 * 1000);
}

// Featured jobs first, every other job keeps its order (a stable sort), for lists the code orders itself.
export function pinFeatured<T extends Dated>(jobs: readonly T[], now: number = Date.now()): T[] {
  return [...jobs.filter((j) => isFeatured(j, now)), ...jobs.filter((j) => !isFeatured(j, now))];
}

// With `pinned` featured jobs shown above the ordinary list on page 1, the ordinary jobs are fetched from this place so no page repeats
// a job or skips one. Page 1 has `size - pinned` ordinary jobs after the pinned ones; every later page has `size`.
export function ordinaryRange(page: number, size: number, pinned: number): { from: number; to: number } {
  const p = Math.max(1, page);
  if (p === 1) return { from: 0, to: Math.max(0, size - pinned) - 1 };
  const from = (p - 1) * size - pinned;
  return { from, to: from + size - 1 };
}

// Whether another job can be boosted now. A job that is already featured can be changed (a longer run) without using a place.
export function boostRoom(featuredNow: number, alreadyFeatured: boolean): boolean {
  return alreadyFeatured || featuredNow < MAX_FEATURED;
}
