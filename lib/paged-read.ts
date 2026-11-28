// Reads every row of a query, a page at a time, so no fixed cap silently cuts a list short (Steve, 20th November 2026, CLAUDE.md item 24).
// Supabase stops any single request at its own "Max rows" setting (often 1,000) whatever the code asks for, so a long list has to be read in
// pages. A page that comes back shorter than the page size is the last one. There is a safety stop so a mistake can never loop for ever, and
// hitting it is reported loudly (`truncated`), never hidden. Kept free of app imports so it can be tested on its own (lib/paged-read.test.ts).

export type PageResult<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

export const PAGE_SIZE = 1000;
export const MAX_PAGES = 200; // 200,000 rows

export async function readAllPages<T>(
  fetchPage: (from: number, to: number) => PageResult<T>,
  pageSize: number = PAGE_SIZE,
  maxPages: number = MAX_PAGES,
): Promise<{ rows: T[]; error: string | null; truncated: boolean }> {
  const rows: T[] = [];
  for (let page = 0; page < maxPages; page++) {
    const { data, error } = await fetchPage(page * pageSize, page * pageSize + pageSize - 1);
    if (error) return { rows, error: error.message, truncated: false };
    const got = data ?? [];
    rows.push(...got);
    if (got.length < pageSize) return { rows, error: null, truncated: false };
  }
  console.error(`readAllPages stopped after ${maxPages} pages of ${pageSize} rows. The list is cut short.`);
  return { rows, error: null, truncated: true };
}
