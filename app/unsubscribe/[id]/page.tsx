import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import { unsubscribe } from "@/lib/unsubscribe";
import { scopeFrom } from "@/lib/unsubscribe-link";

export const metadata: Metadata = { title: "Unsubscribe | Kestrel Eye Care Jobs", robots: { index: false } };

export const dynamic = "force-dynamic";

export default async function Unsubscribe({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ done?: string; s?: string; w?: string }> }) {
  const { id } = await params;
  const { done, s, w } = await searchParams;
  const scope = scopeFrom(w);
  return (
    <AuthShell title={done ? "You are unsubscribed" : scope === "alerts" ? "Stop job alert emails" : scope === "news" ? "Stop news and offers" : "Unsubscribe from Kestrel emails"}>
      {done ? (
        <>
          <p className="auth-intro">{scope === "alerts" ? "We will not email you any more job alerts, follows or saved job reminders. Your alerts are kept, and you can turn the emails back on under Email choices in your account. You will still get news unless you stop that too." : scope === "news" ? "We will not send you any more news, tips or offers. Your job alerts keep coming until you stop them. If you have an account, you will still receive emails about it, such as password resets." : "We will not send you any more marketing emails. If you have an account, you will still receive emails about it, such as password resets."}</p>
          <p className="alt"><Link href="/" className="btn sm ghost">Back to Kestrel</Link></p>
        </>
      ) : (
        <>
          <p className="auth-intro">{scope === "alerts" ? "Press the button and we will stop emailing you the job alerts you set up, the jobs from places you follow and reminders about jobs you saved. We will act on this straight away." : scope === "news" ? "Press the button and we will stop sending you launch news, tips for getting started, product updates and offers. Your job alerts will keep coming. We will act on this straight away." : "Press the button and we will stop sending you launch news, job alerts, product updates and offers. We will act on this straight away."}</p>
          <form action={unsubscribe}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="s" value={s ?? ""} />
            <input type="hidden" name="w" value={scope === "all" ? "" : scope} />
            <button type="submit" className="btn">{scope === "alerts" ? "Stop job alert emails" : scope === "news" ? "Stop news and offers" : "Unsubscribe me from everything"}</button>
          </form>
          {scope !== "all" && <p className="alt"><Link href={`/unsubscribe/${id}?s=${encodeURIComponent(s ?? "")}`}>Stop all Kestrel emails instead</Link></p>}
          <p className="alt">Changed your mind? <Link href="/">Take me back</Link></p>
        </>
      )}
    </AuthShell>
  );
}
