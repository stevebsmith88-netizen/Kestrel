import Image from "next/image";
import Link from "next/link";
import { blogLinkIsLive, hoursRange, parseBlocks, parseInline, type Block } from "@/lib/blog";
import { BLOG_IMAGES } from "@/lib/blog-images";

// `sameDocument` turns a link such as /help#post-a-job into a plain #post-a-job link, so a click on a page that is already open fires the browser's own hashchange.
// `isLive` (blog posts only) turns a link to a post that is not out yet into plain words (lib/blog.ts, blogLinkIsLive).
export function Inline({ text, sameDocument = false, isLive }: { text: string; sameDocument?: boolean; isLive?: (href: string) => boolean }) {
  return (
    <>
      {parseInline(text).map((part, i) =>
        part.type === "bold" ? <strong key={i}>{part.text}</strong>
        : part.type === "link" && isLive && !isLive(part.href) ? <span key={i}>{part.text}</span>
        : part.type === "link" ? (sameDocument && part.href.startsWith("/help#") ? <a key={i} href={part.href.slice(5)}>{part.text}</a> : part.href.startsWith("/") ? <Link key={i} href={part.href}>{part.text}</Link> : <a key={i} href={part.href} rel="noopener noreferrer">{part.text}</a>)
        : <span key={i}>{part.text}</span>,
      )}
    </>
  );
}

// Shows a blog post's text. Everything is rendered as ordinary page text, never as raw HTML.
// A pull quote with no source repeats a line from the post, so screen readers skip it. An image not listed in lib/blog-images.ts is left out.
export default function BlogBody({ body, links }: { body: string; links?: { slug: string; date: string }[] }) {
  const isLive = links ? (href: string) => blogLinkIsLive(href, links) : undefined;
  return <Blocks blocks={parseBlocks(body)} isLive={isLive} />;
}

// A folded section (such as the sources at the bottom of a long post) is a plain details element, so it works without JavaScript.
function Blocks({ blocks, isLive }: { blocks: Block[]; isLive?: (href: string) => boolean }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.type === "h2" ? <h2 key={i}>{b.text}</h2>
        : b.type === "details" ? (
          <details key={i} className="numdetails blogsources">
            <summary><span className="plus" aria-hidden="true">+</span>{b.summary}</summary>
            <Blocks blocks={b.blocks} isLive={isLive} />
          </details>
        )
        : b.type === "quote" ? (
          <figure key={i} className={b.source ? "pullquote cited" : "pullquote"} aria-hidden={b.source ? undefined : true}>
            <blockquote><p><Inline text={b.text} isLive={isLive} /></p></blockquote>
            {b.source && <figcaption>{b.source}</figcaption>}
          </figure>
        )
        : b.type === "table" ? (
          <div key={i} className="tablewrap blogtable">
            <table className="table">
              <thead><tr>{b.head.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr></thead>
              <tbody>{b.rows.map((row, r) => <tr key={r}>{row.map((c, j) => (j === 0 ? <th key={j} scope="row"><Inline text={c} isLive={isLive} /></th> : <td key={j}><Inline text={c} isLive={isLive} /></td>))}</tr>)}</tbody>
            </table>
          </div>
        )
        : b.type === "squares" ? <Squares key={i} head={b.head} rows={b.rows} />
        : b.type === "figure" ? (BLOG_IMAGES[b.src] ? (
          <figure key={i} className={BLOG_IMAGES[b.src].width / BLOG_IMAGES[b.src].height >= 1.3 ? "blogfig wide" : "blogfig"}>
            <Image src={b.src} alt={b.alt} width={BLOG_IMAGES[b.src].width} height={BLOG_IMAGES[b.src].height} sizes={BLOG_IMAGES[b.src].width / BLOG_IMAGES[b.src].height >= 1.3 ? "(max-width: 800px) 100vw, 760px" : "(max-width: 720px) 80vw, 300px"} priority={i === 0} />
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        ) : null)
        : b.type === "ul" ? <ul key={i}>{b.items.map((item, j) => <li key={j}><Inline text={item} isLive={isLive} /></li>)}</ul>
        : <p key={i}><Inline text={b.text} isLive={isLive} /></p>,
      )}
    </>
  );
}

// A table drawn as 1 square for each hour, the longest row in chestnut. The squares are decoration; the hours, fees and names stay as
// table text, so screen readers, search engines and AI assistants read the same figures. Outlined squares are the gap between a lower
// and a higher figure, such as a fee with and without contact lenses.
function Squares({ head, rows }: { head: string[]; rows: string[][] }) {
  const last = head.length - 1;
  const ranges = rows.map((r) => hoursRange(r[last]));
  const most = Math.max(...ranges.map((h) => h?.hi ?? 0));
  return (
    <div className="blogsquares">
      <table>
        <thead className="vh"><tr>{head.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, r) => {
            const h = ranges[r];
            return (
              <tr key={r} className={h && h.hi === most ? "most" : undefined}>
                <th scope="row"><Inline text={row[0]} /></th>
                <td className="sqhours"><Inline text={row[last]} />{/hour/i.test(row[last]) ? "" : " hours"}</td>
                <td className="sqgrid" aria-hidden="true">{h && Array.from({ length: h.hi }, (_, k) => <span key={k} className={k >= h.lo ? "out" : undefined} />)}</td>
                {row.slice(1, last).reverse().map((c, j) => <td key={j} className={j === 0 ? "sqfee" : "sqmeta"}><Inline text={c} /></td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
