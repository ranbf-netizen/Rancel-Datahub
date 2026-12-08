import Link from "next/link";
import Image from "next/image";
import { Zap, ShieldCheck, Smartphone, MessageCircle, GraduationCap, Sparkles, ShoppingBag, Users, Sprout, ArrowRight, Check } from "lucide-react";
import QuickBuyWidget from "./components/QuickBuyWidget";
import UnsupportedSimNotice from "./components/UnsupportedSimNotice";
import FAQAccordion from "./components/FAQAccordion";
import ScrollFade from "./components/ScrollFade";
import LiveDeliveryAnimation from "./components/LiveDeliveryAnimation";
import TestimonialSlider from "./components/TestimonialSlider";
import UpdatePopup from "./components/UpdatePopup";
import HeroSlideshow from "./components/HeroSlideshow";
import NetworkIllustration from "./components/NetworkIllustration";

const SHOW_TESTIMONIALS = false;

export default function HomePage() {
  return (
    <div>
      <UpdatePopup />
      {/* Hero: the original slideshow wallpapers and layout */}
      {/* --- MOBILE: 16:9 image with content on it, Quick Buy below --- */}
      <section className="md:hidden">
        <div className="relative aspect-video w-full overflow-hidden bg-ink">
          <HeroSlideshow />
          <div className="relative flex h-full flex-col justify-center px-5 py-6">
            <p className="text-xs font-medium text-white/75">Ghana&rsquo;s all-in-one platform</p>
            <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-white">
              Ghana&rsquo;s Digital Services Hub
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/data" className="btn-primary !px-4 !py-2 !text-sm">Buy data</Link>
              <Link href="/shop" className="btn-ghost-light !px-4 !py-2 !text-sm">Shop</Link>
            </div>
          </div>
        </div>

        {/* plain trust line + Quick Buy below the image on mobile */}
        <div className="bg-ink px-5 pb-8">
          <p className="border-b border-white/10 py-4 text-[13px] text-white/70">
            Instant delivery &middot; Secure payment with Paystack &middot; Support on WhatsApp
          </p>
          <div className="pt-5">
            <QuickBuyWidget />
          </div>
        </div>
      </section>

      {/* --- DESKTOP: original side-by-side layout --- */}
      <section className="relative hidden bg-ink md:block">
        <HeroSlideshow />
        <div className="container-page relative grid gap-12 py-24 md:grid-cols-2 md:items-center lg:gap-20">
          <div>
            <p className="text-sm font-medium text-white/75">Ghana&rsquo;s all-in-one digital platform</p>
            <h1 className="mt-3 text-[44px] font-semibold leading-[1.08] tracking-[-0.025em] text-white lg:text-[52px]">
              Ghana&rsquo;s Digital<br />Services Hub
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/80">
              Buy data bundles, access digital subscriptions, discover AI-powered tools, download
              digital products, and grow your business, all from one platform.
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/data" className="btn-primary !px-6 !py-3">Buy data</Link>
              <Link href="/shop" className="btn-ghost-light !px-6 !py-3">Shop now</Link>
            </div>
            <p className="mt-10 border-t border-white/15 pt-5 text-sm text-white/70">
              Instant delivery &middot; Secure payment with Paystack &middot; Support on WhatsApp
            </p>
          </div>
          <QuickBuyWidget />
        </div>
      </section>

      {/* Network shortcuts */}
      <section className="border-b border-border bg-mist py-6 sm:py-8">
        <div className="container-page">
          <NetworkIllustration />
        </div>
      </section>

      {/* Services: one list of everything on the site */}
      <ScrollFade>
        <section className="container-page section">
          <div className="max-w-2xl">
            <h2 className="section-title">Everything in one place</h2>
            <p className="section-lead">
              Data, exam results checkers, subscriptions and tools for your business. Pay with
              Mobile Money or card and get most orders straight away.
            </p>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            <ServiceCard icon={Zap} title="Data bundles" desc="MTN, Telecel and AirtelTigo bundles, sent straight to the number you enter." href="/data" cta="Buy data" />
            <ServiceCard icon={GraduationCap} title="Results checkers" desc="WAEC and BECE checker vouchers, shown the moment you pay." href="/results" cta="Get a checker" />
            <ServiceCard icon={ShoppingBag} title="Shop" desc="Subscriptions like Netflix, Apple One and Snapchat Plus, plus templates and guides." href="/shop" cta="Browse the shop" />
            <ServiceCard icon={Sparkles} title="AI tools" desc="Write CVs, WhatsApp adverts, captions and proposals in seconds." href="/tools" cta="Try the tools" />
            <ServiceCard icon={Users} title="Agent programme" desc="Buy at reseller prices, sell from your own store link and keep the profit." href="/agents" cta="Become an agent" />
            <ServiceCard icon={Sprout} title="AFA registration" desc="Register for AFA without an account and track your status." href="/afa" cta="Register" />
          </div>
        </section>
      </ScrollFade>

      {/* Shop */}
      <ScrollFade>
        <section className="container-page pb-14 sm:pb-20">
          <div className="grid overflow-hidden rounded-xl border border-border lg:grid-cols-[1.1fr_1fr]">
            <div className="bg-white p-6 sm:p-10">
              <p className="eyebrow">Shop</p>
              <h2 className="mt-1 section-title">Subscriptions, boosting and digital products</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-slate">
                Templates and guides download right after payment. Grow your reach with Instagram,
                TikTok and YouTube boosting.
              </p>
              <Link href="/shop" className="btn-primary mt-7">Go to the shop</Link>
            </div>
            <ul className="divide-y divide-border border-t border-border bg-mist lg:border-l lg:border-t-0">
              {[
                { href: "/shop", title: "Subscriptions", desc: "Netflix, Apple One, Snapchat Plus" },
                { href: "/shop/boosting", title: "Social media boosting", desc: "Followers, likes and views" },
                { href: "/shop/sms-numbers", title: "Verification numbers", desc: "Numbers for SMS sign-up codes" },
                { href: "/shop", title: "Templates and guides", desc: "Instant download after payment" },
              ].map((item) => (
                <li key={item.title}>
                  <Link href={item.href} className="group flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-white sm:px-8">
                    <span>
                      <span className="block text-[15px] font-medium text-ink">{item.title}</span>
                      <span className="block text-[13px] text-slate">{item.desc}</span>
                    </span>
                    <ArrowRight size={18} strokeWidth={1.75} className="shrink-0 text-ink/35 transition-colors group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </ScrollFade>

      {/* AI Tools showcase */}
      <section className="bg-ink">
        <ScrollFade>
          <div className="container-page grid items-center gap-10 py-14 sm:py-20 md:grid-cols-2 md:gap-14">
            <div>
              <p className="text-[13px] font-medium text-white/55">AI tools</p>
              <h2 className="mt-1 section-title !text-white">Write faster for your business</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/65">
                A professional CV, a WhatsApp advert, social captions or a product description, ready
                in seconds. New accounts start with 5 free credits.
              </p>
              <ul className="mt-6 grid max-w-md grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-white/80">
                {["CV assistant", "WhatsApp adverts", "Captions", "Business names", "Product descriptions", "Proposals"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check size={15} strokeWidth={2.25} className="text-white/45" /> {t}
                  </li>
                ))}
              </ul>
              <Link href="/tools" className="btn-ghost-light mt-8">Try the AI tools</Link>
            </div>
            <div className="overflow-hidden rounded-xl">
              <Image src="/ai-tools-hero.jpg" alt="Hands typing on a laptop" width={768} height={512} sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3] w-full object-cover" />
            </div>
          </div>
        </ScrollFade>
      </section>

      {/* Testimonials: hidden until real customer quotes replace the placeholders below.
          Set SHOW_TESTIMONIALS to true once they are in. */}
      {SHOW_TESTIMONIALS && (
      <ScrollFade>
        <section className="container-page section">
          <h2 className="section-title">What customers say</h2>
          {/* TODO: replace the placeholder quotes/names below with real testimonials; add photoUrl for real photos */}
          <TestimonialSlider
            items={[
              { quote: "Fast and reliable service. My data bundle was delivered within minutes and the process was very smooth.", name: "Kwame Mensah", location: "Accra" },
              { quote: "I use RanCel DataHub regularly for data purchases. The platform is simple, affordable, and easy to use.", name: "Ama Serwaa", location: "Kumasi" },
              { quote: "The results checker purchase was quick and hassle-free. I received my voucher instantly after payment.", name: "Daniel Owusu", location: "Takoradi" },
              { quote: "What I like most is the convenience. I can access digital services anytime without stress.", name: "Abena Asante", location: "Cape Coast" },
            ]}
          />
        </section>
      </ScrollFade>
      )}

      {/* How it works */}
      <ScrollFade>
        <section className="container-page section">
          <h2 className="section-title">How buying data works</h2>
          <ol className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:mt-10 lg:grid-cols-4 lg:gap-6">
            <Step n={1} title="Choose your network" desc="MTN, Telecel or AirtelTigo." />
            <Step n={2} title="Pick a bundle" desc="Sizes from 1GB up, with the price shown upfront." />
            <Step n={3} title="Enter the number and pay" desc="Mobile Money or card, through Paystack." />
            <Step n={4} title="Data arrives" desc="Sent straight to the SIM. Track it any time." />
          </ol>
          <div className="mt-12">
            <LiveDeliveryAnimation />
          </div>
          <div className="mt-6">
            <UnsupportedSimNotice />
          </div>
        </section>
      </ScrollFade>

      {/* Why us */}
      <section className="border-y border-border bg-mist">
        <ScrollFade>
          <div className="container-page section">
            <h2 className="section-title">Why people use RanCel DataHub</h2>
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:mt-10 lg:grid-cols-4">
              <TrustCard icon={Zap} title="Quick delivery" desc="No account needed. Most orders arrive seconds after payment." />
              <TrustCard icon={ShieldCheck} title="Secure payments" desc="Every payment is handled by Paystack. We never see your card." />
              <TrustCard icon={Smartphone} title="All major networks" desc="MTN, Telecel and AirtelTigo, from one place." />
              <TrustCard icon={MessageCircle} title="Real support" desc="Message us on WhatsApp and a person replies." />
            </div>
          </div>
        </ScrollFade>
      </section>

      {/* FAQ */}
      <section className="container-page pb-4 pt-14 sm:pt-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <h2 className="section-title">Questions and answers</h2>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-slate">
              Can&rsquo;t find what you need?{" "}
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "233593064505"}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Message us on WhatsApp
              </a>
              .
            </p>
          </div>
          <FAQAccordion />
        </div>
      </section>
    </div>
  );
}




function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <li className="border-t-2 border-ink pt-4">
      <p className="text-[13px] font-medium text-slate">Step {n}</p>
      <p className="mt-1.5 text-[15px] font-semibold text-ink sm:text-[17px]">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate sm:text-[15px]">{desc}</p>
    </li>
  );
}

function TrustCard({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div>
      <Icon size={22} strokeWidth={1.75} className="text-ink" />
      <p className="mt-3 text-[15px] font-semibold text-ink sm:mt-4 sm:text-[17px]">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate sm:text-[15px]">{desc}</p>
    </div>
  );
}

function ServiceCard({ icon: Icon, title, desc, href, cta }: { icon: React.ElementType; title: string; desc: string; href: string; cta: string }) {
  return (
    <Link href={href} className="group flex items-start gap-4 bg-white p-5 transition-colors hover:bg-mist sm:flex-col sm:gap-0 sm:p-7">
      <Icon size={22} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink sm:mt-0" />
      <span className="flex min-w-0 flex-1 flex-col sm:mt-4">
        <span className="text-[16px] font-semibold text-ink sm:text-[17px]">{title}</span>
        <span className="mt-1 flex-1 text-sm leading-relaxed text-slate sm:text-[15px]">{desc}</span>
        <span className="mt-4 hidden items-center gap-1 text-sm font-semibold text-primary sm:inline-flex">
          {cta} <ArrowRight size={15} strokeWidth={2} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
      <ArrowRight size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink/35 sm:hidden" />
    </Link>
  );
}
