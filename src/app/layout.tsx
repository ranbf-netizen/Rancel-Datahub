import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import { getSession } from "@/lib/auth";
import LogoutButton from "./components/LogoutButton";
import MobileNav from "./components/MobileNav";
import MoreMenu from "./components/MoreMenu";
import WhatsAppButton from "./components/WhatsAppButton";
import Footer from "./components/Footer";
import AnnouncementBanner from "./components/AnnouncementBanner";
import ChromeGate, { StorefrontBar } from "./components/ChromeGate";
import VisitTracker from "./components/VisitTracker";
import { LogIn, UserRoundPlus } from "lucide-react";
import FloatingJoinButton from "./components/FloatingJoinButton";
import ThemeToggle from "./components/ThemeToggle";

// Applies the saved light/dark choice before the first paint (no flash).
const THEME_SCRIPT = `try{if(localStorage.getItem("rdh-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

// Fonts ship with the site (src/app/fonts), so the build never has to reach
// Google and pages never wait on Google's servers before showing text.
const inter = localFont({
  src: "./fonts/Inter-latin-var.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});
const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-latin-var.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-space-grotesk",
});

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_DESCRIPTION =
  "Buy cheap MTN, Telecel and AirtelTigo data bundles, WAEC and BECE results checker PINs, digital products and AI tools in Ghana. Instant delivery, secure payment.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://www.ranceldatahub.shop"),
  title: {
    default: "RanCel DataHub | Data bundles, results checkers & more",
    template: "%s | RanCel DataHub",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "RanCel DataHub",
    title: "RanCel DataHub | Data bundles, results checkers & more",
    description: SITE_DESCRIPTION,
    locale: "en_GH",
  },
  twitter: {
    card: "summary_large_image",
    title: "RanCel DataHub",
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const session = getSession();

  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Suspense fallback={null}><VisitTracker /></Suspense>
        <Suspense fallback={null}>
        <ChromeGate>
        <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-ink">
              <Image src="/logo.svg" alt="RanCel DataHub" width={36} height={36} className="h-9 w-9" priority />
              <span>RanCel <span className="text-primary">DataHub</span></span>
            </Link>

                        {/* Desktop nav */}
            <nav className="hidden items-center gap-5 text-sm font-medium text-ink/80 lg:flex">
              <Link href="/data" className="hover:text-primary">Buy Data</Link>
              <Link href="/shop" className="hover:text-primary">Shop</Link>
              <Link href="/tools" className="hover:text-primary">AI Tools</Link>
              <Link href="/track" className="hover:text-primary">Track</Link>

              {/* More dropdown for the rest */}
              <MoreMenu />

              {/* divider between browse links and account actions */}
              <span className="h-5 w-px bg-ink/15" />
              <ThemeToggle className="!h-9 !w-9" />

              {session ? (
                <>
                  <Link href="/orders" className="hover:text-primary">My Orders</Link>
                  <Link href="/agent" className="hover:text-primary">Dashboard</Link>
                  {session.role === "ADMIN" && (
                    <Link href="/admin" className="hover:text-primary">Admin</Link>
                  )}
                  <LogoutButton />
                </>
              ) : (
                <>
                  <Link href="/login" className="inline-flex items-center gap-1.5 hover:text-primary">
                    <LogIn size={15} /> Log in
                  </Link>
                  <Link href="/register" className="btn-primary inline-flex items-center gap-1.5 !px-4 !py-2">
                    <UserRoundPlus size={15} /> Sign up
                  </Link>
                </>
              )}
            </nav>
            {/* Mobile: theme switch + menu */}
            <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle />
              <MobileNav session={session} />
            </div>
          </div>
        </header>
        <AnnouncementBanner />
        </ChromeGate>
        </Suspense>

        <Suspense fallback={null}>
        <StorefrontBar />
        </Suspense>
        <main>{children}</main>
        <Suspense fallback={null}>
        <ChromeGate>
                <Footer />
        <WhatsAppButton />
                <FloatingJoinButton
          href="https://whatsapp.com/channel/0029Vb9D7Oa17EmzAbEvPn0O"
          label="Join our Channel"
          icon="channel"
          color="green"
          position="bottom-4 left-4"
          hideOn={["/agent"]}       
        />
        </ChromeGate>
        </Suspense>
      </body>
    </html>
  );
}