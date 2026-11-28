# Fake jobs policy: versions

Ontario's Employment Standards Act requires a job board to keep a copy of every version of its written policy on fraudulent job posts for 3 years after that version stops being in effect. The policy is the page at `/fake-jobs` (`app/fake-jobs/page.tsx`). Every version is also kept in the repository's history; this list says which version was in force when.

When the policy changes: change the page and its "Last updated" date, add a row here with the commit, and keep the old row. Do not delete a row until 3 years after its "In force until" date.

| Version | In force from | In force until | Commit | What changed |
| --- | --- | --- | --- | --- |
| 1 | 13th November 2026 | 28th November 2026 | the commit that adds this file | First version. Reports looked at within 2 business days (Steve, 13th November 2026). |
| 2 | 28th November 2026 | (current) | the pull request that sweeps the human review wording (28th November 2026) | One sentence changed: "A person at Kestrel reads every job before it goes live" now starts "During launch,", following the brand rule not to promise human review beyond launch (Steve, 18th November and 28th November 2026). The 2 business day promise for reports and everything else is unchanged. |
