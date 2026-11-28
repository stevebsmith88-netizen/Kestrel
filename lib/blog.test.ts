// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { BLOG_IMAGES } from "./blog-images.ts";
import { BLOG_TOPICS, blogLinkIsLive, excerpt, firstImage, hoursRange, isPublished, parseBlocks, parseInline, readingMinutes, safeHref, todayInToronto, visiblePosts } from "./blog.ts";
import { POSTS } from "../content/posts.ts";

test("text becomes headings, lists and paragraphs", () => {
  const blocks = parseBlocks("Intro line\ncontinues here.\n\n## A heading\n\n- one\n- two\n\nLast.");
  assert.deepEqual(blocks, [
    { type: "p", text: "Intro line continues here." },
    { type: "h2", text: "A heading" },
    { type: "ul", items: ["one", "two"] },
    { type: "p", text: "Last." },
  ]);
});

test("only safe links are kept", () => {
  assert.equal(safeHref("/jobs"), true);
  assert.equal(safeHref("https://example.com"), true);
  assert.equal(safeHref("//evil.example"), false);
  assert.equal(safeHref("javascript:alert(1)"), false);
  assert.equal(safeHref("http://example.com"), false);
  const parts = parseInline("See [jobs](/jobs), **this**, and [bad](javascript:alert(1)).");
  assert.ok(parts.some((p) => p.type === "link" && p.href === "/jobs"));
  assert.ok(parts.some((p) => p.type === "bold" && p.text === "this"));
  assert.ok(!parts.some((p) => p.type === "link" && p.href.startsWith("javascript")));
});

test("every post is complete and follows the house style", () => {
  const slugs = new Set<string>();
  for (const post of POSTS) {
    assert.match(post.slug, /^[a-z0-9-]+$/);
    assert.ok(!slugs.has(post.slug), `duplicate slug ${post.slug}`);
    slugs.add(post.slug);
    assert.ok(post.title.length <= 70, `${post.slug} title is too long for search results`);
    assert.ok(post.description.length >= 70 && post.description.length <= 160, `${post.slug} description should be 70 to 160 characters`);
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(readingMinutes(post.body) >= 2, `${post.slug} is very short`);
    assert.ok(!/[–—]/.test(`${post.title} ${post.description} ${post.body}`), `${post.slug} uses a dash as punctuation`);
    assert.ok(!/\S[ \t]+-[ \t]+\S/.test(post.body), `${post.slug} uses a hyphen as punctuation`);
  }
});

test("a post appears at the start of its date in Toronto, not before", () => {
  const post = { date: "2026-11-13" };
  // 13th November 2026 is on standard time (UTC minus 5), so midnight Eastern is 05:00 UTC.
  assert.equal(isPublished(post, new Date("2026-11-13T04:59:00Z")), false);
  assert.equal(isPublished(post, new Date("2026-11-13T05:00:00Z")), true);
  assert.equal(isPublished(post, new Date("2026-11-20T12:00:00Z")), true);
  assert.equal(todayInToronto(new Date("2026-11-13T04:59:00Z")), "2026-11-12");
});

test("on the live site scheduled posts are hidden, and on previews they are shown", () => {
  const posts = [{ date: "2026-10-30" }, { date: "2026-11-13" }, { date: "2026-11-27" }];
  const now = new Date("2026-11-14T15:00:00Z");
  assert.deepEqual(visiblePosts(posts, now, false), [{ date: "2026-10-30" }, { date: "2026-11-13" }]);
  assert.equal(visiblePosts(posts, now, true).length, 3);
});

test("the posts are spaced at least 3 days apart after the first 3, and none links to a post that is not out yet", () => {
  const dates = [...new Set(POSTS.map((p) => p.date))].sort();
  for (let i = 1; i < dates.length; i++) {
    const days = (Date.parse(dates[i]) - Date.parse(dates[i - 1])) / 86_400_000;
    // the first 3 posts were published together at the start; every later one waits at least 3 days for the one before, so a Tuesday
    // post can sit between the weekly Friday posts (Steve, 13th November 2026: "happy to saturate over the coming weeks")
    if (dates[i - 1] >= "2026-10-30" && POSTS.filter((p) => p.date === dates[i - 1]).length === 1) assert.ok(days >= 3, `${dates[i]} is only ${days} days after ${dates[i - 1]}`);
  }
  for (const post of POSTS) {
    for (const match of post.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)) {
      const target = POSTS.find((p) => p.slug === match[1]);
      assert.ok(target, `${post.slug} links to a post that does not exist: ${match[1]}`);
      // A link to a later post is allowed: it shows as plain words until that post is out (blogLinkIsLive), then turns into a link by itself.
    }
  }
});

test("an excerpt is plain text, ends cleanly, and is never longer than asked", () => {
  for (const post of POSTS) {
    const text = excerpt(post.body);
    assert.ok(text.length > 40 && text.length <= 231, `${post.slug} excerpt is ${text.length} characters`);
    assert.ok(!/[*\[\]]|\]\(/.test(text), `${post.slug} excerpt still has markdown in it`);
    assert.ok(/[.?!\u2026]$/.test(text), `${post.slug} excerpt does not end cleanly: ${text}`);
  }
  assert.equal(excerpt("Short **bold** and a [link](/jobs).\n\nSecond."), "Short bold and a link.");
  assert.equal(excerpt("## Only a heading"), "");
});

test("pull quotes, tables and images become their own blocks", () => {
  const blocks = parseBlocks("> A line worth repeating.\n\n> Said by someone.\n> source: A clinic owner\n\n| Role | Pay |\n| --- | --- |\n| Optician | $30 |\n\n![A card](/images/blog/cover-letter.png)\nA caption.");
  assert.deepEqual(blocks, [
    { type: "quote", text: "A line worth repeating." },
    { type: "quote", text: "Said by someone.", source: "A clinic owner" },
    { type: "table", head: ["Role", "Pay"], rows: [["Optician", "$30"]] },
    { type: "figure", src: "/images/blog/cover-letter.png", alt: "A card", caption: "A caption." },
  ]);
  // an image from anywhere else stays plain text, never an image
  assert.equal(parseBlocks("![x](https://example.com/a.png)")[0].type, "p");
});

test("every post has a pull quote, and every image it uses is listed and exists", () => {
  for (const post of POSTS) {
    const blocks = parseBlocks(post.body);
    assert.ok(blocks.some((b) => b.type === "quote"), `${post.slug} has no pull quote (Steve, 13th November 2026: every post gets at least 1)`);
    for (const b of blocks) {
      if (b.type === "figure") {
        assert.ok(BLOG_IMAGES[b.src], `${post.slug} uses ${b.src}, which is not in lib/blog-images.ts`);
        assert.ok(existsSync(`public${b.src}`), `${b.src} is missing from public`);
        // Steve, 13th November 2026: every blog image needs alt text that says what is on it
        assert.ok(b.alt.trim().length >= 20, `${post.slug} has an image with no useful alt text`);
      }
      if (b.type === "table") for (const row of b.rows) assert.equal(row.length, b.head.length, `${post.slug} has a table row with the wrong number of cells`);
    }
  }
  assert.equal(firstImage("Text.\n\n![A photo of an optician](/images/blog/x.png)"), "/images/blog/x.png");
  assert.equal(firstImage("No pictures here."), undefined);
});

test("every post has a topic from the list, and every topic has posts", () => {
  const ids = BLOG_TOPICS.map((t) => t.id as string);
  for (const post of POSTS) assert.ok(ids.includes(post.topic), `${post.slug} has no topic, or an unknown one`);
  for (const id of ids) assert.ok(POSTS.some((p) => p.topic === id), `the topic ${id} has no posts`);
});

test("a folded section holds the blocks between its markers, and ends at the closing marker or the end of the post", () => {
  const blocks = parseBlocks("Intro.\n\n::: Where these figures come from\n\n- [One](https://example.com)\n- Two\n\n:::\n\nAfter.");
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, "p");
  const details = blocks[1];
  assert.equal(details.type, "details");
  if (details.type !== "details") return;
  assert.equal(details.summary, "Where these figures come from");
  assert.deepEqual(details.blocks.map((b) => b.type), ["ul"]);
  assert.equal(blocks[2].type, "p");
  const open = parseBlocks("Intro.\n\n::: Sources\n\n- One\n\nMore.");
  assert.equal(open.length, 2);
  assert.deepEqual(open[1].type === "details" ? open[1].blocks.map((b) => b.type) : [], ["ul", "p"]);
});

test("a table marked [squares] becomes a squares chart, and its hours are read as a range", () => {
  const [b] = parseBlocks("[squares]\n| Province | Fee | Hours |\n| --- | --- | --- |\n| Ontario | $1,237.35 | About 43 |\n| Alberta | $680.10 to $839.85 | About 24 to 30 |");
  assert.equal(b.type, "squares");
  if (b.type !== "squares") return;
  assert.deepEqual(b.head, ["Province", "Fee", "Hours"]);
  assert.equal(b.rows.length, 2);
  assert.deepEqual(hoursRange(b.rows[0][2]), { lo: 43, hi: 43 });
  assert.deepEqual(hoursRange(b.rows[1][2]), { lo: 24, hi: 30 });
  assert.equal(hoursRange("Not published"), null);
});

test("a link to a post that is not out yet shows as plain words until its date, then switches on by itself", () => {
  const posts = [{ slug: "out-now", date: "2026-11-24" }, { slug: "coming-soon", date: "2026-12-01" }];
  const before = new Date("2026-12-01T04:59:00Z"); // 11:59pm on 30th November in Toronto
  const after = new Date("2026-12-01T05:00:00Z"); // midnight on 1st December in Toronto
  assert.equal(blogLinkIsLive("/blog/out-now", posts, before, false), true);
  assert.equal(blogLinkIsLive("/blog/coming-soon", posts, before, false), false);
  assert.equal(blogLinkIsLive("/blog/coming-soon", posts, after, false), true);
});

test("previews show scheduled posts, so their links work there too; other links are never held back", () => {
  const posts = [{ slug: "coming-soon", date: "2099-01-01" }];
  assert.equal(blogLinkIsLive("/blog/coming-soon", posts, new Date(), true), true);
  for (const href of ["/jobs", "/resources#pay", "https://opto.ca/x"]) assert.equal(blogLinkIsLive(href, posts, new Date(), false), true);
});

test("a link to a post that does not exist is never live", () => {
  assert.equal(blogLinkIsLive("/blog/no-such-post", [{ slug: "a", date: "2026-01-01" }], new Date(), true), false);
});

