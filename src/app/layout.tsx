import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans, Newsreader } from "next/font/google";

import "lenis/dist/lenis.css";
import "./globals.css";

import { Providers } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CaseStudyNav } from "@/components/project/CaseStudyNav";
import { projects } from "@/data/projects";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { profile } from "@/data/profile";
import { introScript } from "@/lib/intro";
import { siteDescription, siteKeywords, siteTitle, siteUrl } from "@/lib/site";

// Bricolage Grotesque has optical sizes, so headlines tighten up at large
// sizes; Instrument Sans keeps body copy clean and quiet.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-bricolage",
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
});

// A light, sharp-serifed display serif for case-study titles.
const serif = Newsreader({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-newsreader",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s | ${profile.name}`,
  },
  description: siteDescription,
  applicationName: profile.name,
  keywords: siteKeywords,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    siteName: profile.name,
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

// Only what the case-study bar shows, so the full project data stays on the server.
const caseStudyNavProjects = projects.map(({ slug, title }) => ({ slug, title }));

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a09" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${serif.variable} ${mono.variable} antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden bg-bg text-fg">
        {/* Before anything paints: decides whether this load plays the entrance curtain. */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <Providers>
          <a
            href="#main"
            className="fixed left-4 top-4 z-100 -translate-y-24 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink focus:translate-y-0"
          >
            Skip to content
          </a>
          <SiteHeader />
          <CaseStudyNav projects={caseStudyNavProjects} />
          <main id="main">{children}</main>
          <SiteFooter />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
