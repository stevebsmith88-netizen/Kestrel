import type { Metadata, Viewport } from "next";
import "./fonts-other-letters";
import "./globals.css";
import AttributionCapture from "@/components/AttributionCapture";
import CloseMenuOnEscape from "@/components/CloseMenuOnEscape";
import DemoBanner from "@/components/DemoBanner";
import { demoMode } from "@/lib/demo";
import { fontVariables } from "./fonts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://eyecarejobs.ca";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // The demo copy of the site must never appear in search results.
  ...(demoMode() ? { robots: { index: false, follow: false } } : {}),
  title: "Kestrel Eye Care Jobs | Coming soon",
  description:
    "Kestrel Eye Care Jobs is a job board for optometrists, opticians, assistants and clinic teams across Canada. Join the waitlist to hear first when Kestrel launches.",
  openGraph: {
    title: "Kestrel Eye Care Jobs | Coming soon",
    description: "Eye care jobs across Canada. Join the waitlist to hear first when Kestrel launches.",
    images: [{ url: "/brand/kestrel-share-1200x630.png", width: 1200, height: 630, alt: "Kestrel Eye Care Jobs" }],
    locale: "en_CA",
    type: "website",
  },
  // The name under the icon when someone adds Kestrel to their iPhone home screen. The icon is app/apple-icon.png.
  appleWebApp: { title: "Kestrel" },
  // The share picture is 1200 by 630, so links shared on X and similar sites show it full width (audit P1-52).
  twitter: { card: "summary_large_image", images: ["/brand/kestrel-share-1200x630.png"] },
};

export const viewport: Viewport = { themeColor: "#1B2B4B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: on saved public pages a line of script adds a class to <html> when a sign in cookie is present (SiteHeader).
    <html lang="en-CA" style={fontVariables} suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        <AttributionCapture />
        <CloseMenuOnEscape />
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
