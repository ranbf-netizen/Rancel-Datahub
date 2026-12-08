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
import NavLink from "./components/NavLink";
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
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Suspense fallback={null}><VisitTracker /></Suspense>
        <Suspense fallback={null}>
        <ChromeGate>
        <header className="sticky top-0 z-40 border-b border-border bg-white">
          <div className="container-page flex h-14 items-center justify-between gap-6 lg:h-16">
            <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[17px] font-semibold tracking-[-0.01em] text-ink">
              <Image src="/logo.svg" alt="" width={30} height={30} className="h-[30px] w-[30px]" priority />
              <span>RanCel <span className="text-primary">DataHub</span></span>
            </Link>

            {/* Desktop nav */}
            <nav aria-label="Main" className="hidden flex-1 items-center gap-7 pl-4 lg:flex">
              <NavLink href="/data">Buy data</NavLink>
              <NavLink href="/shop">Shop</NavLink>
              <NavLink href="/tools">AI tools</NavLink>
              <NavLink href="/track">Track order</NavLink>
              <MoreMenu />
            </nav>

            <div className="hidden items-center gap-5 lg:flex">
              <ThemeToggle className="!h-9 !w-9" />
              {session ? (
                <>
                  <NavLink href="/orders">My orders</NavLink>
                  <NavLink href="/agent">Dashboard</NavLink>
                  {session.role === "ADMIN" && <NavLink href="/admin">Admin</NavLink>}
                  <LogoutButton />
                </>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-medium text-ink/80 transition-colors hover:text-ink">
                    Log in
                  </Link>
                  <Link href="/register" className="btn-primary !px-4 !py-2">
                    Sign up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile: theme switch + menu */}
            <div className="-mr-2 flex items-center lg:hidden">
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
        <main className="min-h-[60vh]">{children}</main>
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