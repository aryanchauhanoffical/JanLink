import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { THEME_INIT_SCRIPT } from "@/components/ThemeToggle";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TabBar } from "@/components/TabBar";
import { WelcomeNotice } from "@/components/WelcomeNotice";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Devanagari is a first-class script here, not an afterthought toggle. Geist has
 * no Devanagari coverage, so Noto sits behind it in the stack and picks up every
 * Hindi glyph without a flash of missing text.
 */
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-deva",
  subsets: ["devanagari", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JanLink: civic complaints with a name attached",
    template: "%s · JanLink",
  },
  description:
    "Report a civic problem with one photo. JanLink routes it to the right municipal department, puts a visible clock on it, and publishes the record next to the representative who is answerable for the ward.",
  applicationName: "JanLink",
  openGraph: {
    title: "JanLink",
    description:
      "One photo. The right department. A clock everyone can see. A prototype for the Build What Moves India brief.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
    { media: "(prefers-color-scheme: dark)", color: "#101315" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Applies a saved theme before first paint, so choosing dark does not
            cost you a white flash on every navigation. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${geist.variable} ${geistMono.variable} ${devanagari.variable} antialiased`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--r-sm)] focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-on"
        >
          Skip to content
        </a>
        <StoreProvider>
          <div className="flex min-h-[100dvh] flex-col">
            <SiteHeader />
            <main id="main" className="flex-1 pb-24 md:pb-0">
              {children}
            </main>
            <SiteFooter />
            <TabBar />
          </div>
          <WelcomeNotice />
        </StoreProvider>
      </body>
    </html>
  );
}
