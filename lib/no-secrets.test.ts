// Run with: npm test
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

// Security plan (10th December 2026): no real key may ever be committed. GitHub's own secret scanning
// also watches the repository, but this check runs on every pull request and in every Claude session,
// so a key pasted by mistake is caught before it is pushed. Patterns match the shape of each
// service's real keys, so a placeholder such as "sk_live_..." in a document does not trip it.
const root = new URL("..", import.meta.url).pathname;

const PATTERNS: Array<[string, RegExp]> = [
  ["Supabase secret key", /sb_secret_[A-Za-z0-9_-]{20,}/],
  ["Supabase service role JWT", /eyJhbGciOi[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]*cm9sZSI6InNlcnZpY2Vfcm9sZS[A-Za-z0-9_-]*\.[A-Za-z0-9_-]{20,}/],
  ["Stripe secret or restricted key", /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{20,}/],
  ["Stripe webhook secret", /\bwhsec_[A-Za-z0-9]{20,}/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["Resend key", /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/],
  ["Slack webhook address", /hooks\.slack\.com\/services\/T[A-Z0-9]{6,}\/B[A-Z0-9]{6,}\/[A-Za-z0-9]{20,}/],
  ["Slack token", /\bxox[bpa]-[0-9]{6,}-[A-Za-z0-9-]{20,}/],
  ["GitHub token", /\b(?:ghp|gho|ghs|ghu)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}/],
  ["Private key block", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
];

// Deliberate fakes in tests ("sk_test_51HIDDENHIDDEN") are allowed: a real key never spells these words.
const PLACEHOLDER = /SECRET|HIDDEN|FAKE|EXAMPLE|DUMMY|PLACEHOLDER|aaaaaaaa|xxxxxxxx/i;

function trackedFiles(): string[] {
  try {
    return execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

test("no real key or secret is committed to the repository", () => {
  const found: string[] = [];
  for (const file of trackedFiles()) {
    if (/\.(png|jpe?g|gif|webp|ico|pdf|woff2?|xlsx|docx|zip)$/i.test(file)) continue;
    const path = join(root, file);
    let text: string;
    try {
      if (statSync(path).size > 5_000_000) continue;
      text = readFileSync(path, "utf8");
    } catch {
      continue;
    }
    for (const [name, pattern] of PATTERNS) {
      const global = new RegExp(pattern.source, "g");
      for (const m of text.matchAll(global)) {
        if (!PLACEHOLDER.test(m[0])) found.push(`${file}: looks like a ${name}`);
      }
    }
  }
  assert.deepEqual(found, [], "Remove the key, rotate it in its service (docs/security.md) and never commit it again.");
});

test("the patterns catch real looking keys", () => {
  const fake = "sk_live_" + "4eC39HqLyjWDarjtT1zdp7dc";
  assert.ok(PATTERNS.some(([, p]) => p.test(fake)));
  assert.ok(!PATTERNS.some(([, p]) => p.test("sk_live_...")));
});
