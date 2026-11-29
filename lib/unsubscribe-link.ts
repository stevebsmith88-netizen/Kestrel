import { SITE_URL } from "./email-layout.ts";
import { signValue, valueIsGenuine } from "./unsubscribe-token.ts";

// The unsubscribe link for a waitlist entry or an account. It carries a signature, because account ids can be seen
// by other signed in people and an id on its own must not be enough to switch someone's emails off.
const secret = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

// What a link stops (outside review finding TR-03). A link with no scope stops everything, as every link did before. An alert email carries
// the "alerts" link, a news email the "news" link. The scope is not part of the signature: it can only narrow what a signed link does.
export type UnsubscribeScope = "all" | "alerts" | "news";
export const scopeFrom = (w: string | null | undefined): UnsubscribeScope => (w === "alerts" || w === "news" ? w : "all");

export const unsubscribeIdUrl = (id: string, scope: UnsubscribeScope = "all") =>
  `${SITE_URL}/unsubscribe/${id}?s=${signValue(secret(), "unsubscribe-id", id)}${scope === "all" ? "" : `&w=${scope}`}`;

export const unsubscribeIdIsGenuine = (id: string, signature: string | undefined) => Boolean(secret()) && valueIsGenuine(secret(), "unsubscribe-id", id, signature);
