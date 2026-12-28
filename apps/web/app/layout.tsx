import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LazyMotionProvider } from "@/components/LazyMotionProvider";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { BookingProvider } from "@/components/sections/BookingProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { CursorFollower } from "@/components/CursorFollower";
import { PageIntro } from "@/components/PageIntro";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  style: ["normal", "italic"],
  weight: ["700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nafiz Anam | Technology & Product Partner",
    template: "%s | Nafiz Anam",
  },
  description:
    "I diagnose the real problem behind a technical bottleneck, decide the right direction, and lead or execute the fix. Working with growth-stage businesses and funded founders.",
  keywords: [
    "software engineer",
    "software architect",
    "web development",
    "SaaS",
    "consulting",
    "Next.js",
    "Node.js",
    "TypeScript",
  ],
  authors: [{ name: "Nafiz Anam", url: SITE_URL }],
  creator: "Nafiz Anam",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Nafiz Anam",
    title: "Nafiz Anam | Technology & Product Partner",
    description:
      "I diagnose the real problem behind a technical bottleneck, decide the right direction, and lead or execute the fix. Working with growth-stage businesses and funded founders.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Nafiz Anam" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nafiz Anam | Technology & Product Partner",
    description:
      "I diagnose the real problem behind a technical bottleneck, decide the right direction, and lead or execute the fix. Working with growth-stage businesses and funded founders.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: SITE_URL },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F9F4F1" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E1D" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${playfair.variable} ${jakarta.variable} ${jetbrains.variable} font-sans`}>
        {API_URL && <link rel="preconnect" href={API_URL} crossOrigin="anonymous" />}
        <link rel="preconnect" href="https://sst.nafizanam.com" />
        {/* Page-level metadata `alternates` replaces the layout's, so the RSS link lives here to appear on every page. */}
        <link rel="alternate" type="application/rss+xml" title="Nafiz Anam | Insights" href={`${SITE_URL}/feed.xml`} />
        <PersonJsonLd />
        <Suspense fallback={null}>
          <GoogleTagManager />
        </Suspense>
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        <ThemeProvider>
          <LazyMotionProvider>
            <PageIntro />
            <SmoothScroll>
              <BookingProvider>{children}</BookingProvider>
            </SmoothScroll>
          </LazyMotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
