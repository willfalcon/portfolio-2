import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { VisualEditing } from "next-sanity/visual-editing";
import { draftMode } from "next/headers";

import "./globals.css";
import { appearanceScript } from "@/components/appearance";
import { SanityLive } from "@/sanity/lib/live";
import { DisableDraftMode } from "@/components/disable-draft-mode";

const geistSans = Geist({
  variable: "--font-text",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const title = "Will Hawks: frontend engineer, React and Next.js";
const description =
  "Portfolio of Will Hawks, a frontend engineer with 9 years of web work in React, Next.js, Vue and WordPress, open to remote roles.";

// The live domain, set on the host (SITE_URL=https://example.com). Share cards need absolute URLs,
// so the canonical link and og:image are only written once it is known.
const site = process.env.SITE_URL;

export const metadata: Metadata = {
  metadataBase: site ? new URL(site) : undefined,
  alternates: site ? { canonical: "/" } : undefined,
  title,
  description,
  openGraph: {
    type: "website",
    title: "Will Hawks, frontend engineer",
    description:
      "Selected work: the Mississippi Department of Human Services site, Move to Learn TV and Skwahdle.",
    images: site ? ["/share.jpg"] : undefined,
  },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { isEnabled: isDraftMode } = await draftMode();

  return (
    // The inline script adds "light" or "dark" to <html> before React hydrates, so React is
    // told to accept that class rather than flag it as a mismatch.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-ink transition-colors font-text md:w-176 lg:w-234 max-w-full mx-auto px-4">
        {children}
        <SanityLive includeDrafts={isDraftMode} />
        {isDraftMode && (
          <>
            <VisualEditing />
            <DisableDraftMode />
          </>
        )}
      </body>
    </html>
  );
}
